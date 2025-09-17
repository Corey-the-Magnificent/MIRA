/**
 * MIRA Slide Show Viewer Usage Example
 * Demonstrates how to integrate the slideshow-viewer component
 */

(function() {
    'use strict';

    angular.module('mira.example', ['mira.slideshow'])
        .controller('SlideshowExampleController', SlideshowExampleController);

    SlideshowExampleController.$inject = ['$http', '$log', '$window'];

    function SlideshowExampleController($http, $log, $window) {
        var vm = this;

        // Component state
        vm.quickReviewCases = [];
        vm.isLoading = false;
        vm.showSlideshow = false;
        vm.completedSession = null;

        // Public methods
        vm.loadQuickReviewCases = loadQuickReviewCases;
        vm.startSlideshowReview = startSlideshowReview;
        vm.onCaseClassification = onCaseClassification;
        vm.onCaseAnnotation = onCaseAnnotation;
        vm.onSlideshowExit = onSlideshowExit;
        vm.returnToQueue = returnToQueue;

        // Initialize
        init();

        function init() {
            loadQuickReviewCases();
        }

        /**
         * Load Quick Review cases from the backend API
         * Implements data retrieval for REQ-3.5
         */
        function loadQuickReviewCases() {
            vm.isLoading = true;

            $http.get('/api/cases/quick-review', {
                params: {
                    date: new Date().toISOString().split('T')[0],
                    status: 'pending'
                }
            })
            .then(function(response) {
                vm.quickReviewCases = response.data.cases.map(function(caseData) {
                    return {
                        caseId: caseData.id,
                        patientId: caseData.patient_id,
                        treatmentSite: caseData.treatment_site,
                        treatmentDate: caseData.treatment_date,
                        shiftMagnitude: calculateShiftMagnitude(caseData.shift_vectors),
                        videoPath: '/api/videos/slideshow/' + caseData.id + '.mp4',
                        shiftVectors: formatShiftVectors(caseData.shift_vectors),
                        reviewDuration: caseData.default_review_duration || 10,
                        priority: caseData.priority || 'normal',
                        metadata: {
                            machineId: caseData.machine_id,
                            treatmentTime: caseData.treatment_time,
                            technique: caseData.technique
                        }
                    };
                });

                $log.info('Loaded', vm.quickReviewCases.length, 'Quick Review cases');
            })
            .catch(function(error) {
                $log.error('Failed to load Quick Review cases:', error);
                vm.quickReviewCases = [];
            })
            .finally(function() {
                vm.isLoading = false;
            });
        }

        /**
         * Start the Slide Show review process
         */
        function startSlideshowReview() {
            if (vm.quickReviewCases.length === 0) {
                $log.warn('No Quick Review cases available');
                return;
            }

            vm.showSlideshow = true;
            $log.info('Starting Slide Show review for', vm.quickReviewCases.length, 'cases');
        }

        /**
         * Handle case classification from the slideshow viewer
         * Implements classification callback for REQ-3.5
         */
        function onCaseClassification(caseData, classification, index) {
            $log.info('Case classified:', caseData.patientId, 'as', classification);

            // Send classification to backend
            $http.post('/api/cases/' + caseData.caseId + '/classify', {
                classification: classification,
                reviewDuration: caseData.reviewDuration,
                timestamp: new Date().toISOString(),
                reviewer: getCurrentUser().id
            })
            .then(function(response) {
                $log.info('Classification saved for case', caseData.caseId);

                // Update case status based on classification
                if (classification === 'Acceptable') {
                    // Add to batch approval queue
                    addToBatchApproval(caseData);
                } else if (classification === 'Full Review') {
                    // Route to traditional OIS queue
                    routeToOISQueue(caseData);
                }
            })
            .catch(function(error) {
                $log.error('Failed to save classification for case', caseData.caseId, error);
                // Could implement retry logic or local storage backup
            });
        }

        /**
         * Handle annotation from the slideshow viewer
         * Implements annotation callback for REQ-3.5
         */
        function onCaseAnnotation(caseData, annotation) {
            $log.info('Annotation added for case:', caseData.patientId);

            // Send annotation to backend
            $http.post('/api/cases/' + caseData.caseId + '/annotate', {
                annotation: annotation,
                timestamp: caseData.annotations[caseData.annotations.length - 1].timestamp,
                createdAt: new Date().toISOString(),
                reviewer: getCurrentUser().id
            })
            .then(function(response) {
                $log.info('Annotation saved for case', caseData.caseId);
            })
            .catch(function(error) {
                $log.error('Failed to save annotation for case', caseData.caseId, error);
            });
        }

        /**
         * Handle slideshow exit
         * Implements session completion for REQ-3.5
         */
        function onSlideshowExit(completedCases, totalCases) {
            vm.showSlideshow = false;

            vm.completedSession = {
                completedCases: completedCases,
                totalCases: totalCases,
                completionRate: (completedCases.length / totalCases) * 100,
                sessionEndTime: new Date(),
                summary: generateSessionSummary(completedCases)
            };

            $log.info('Slideshow session completed:', vm.completedSession);

            // Send session summary to backend
            $http.post('/api/sessions/slideshow-complete', vm.completedSession)
                .then(function(response) {
                    $log.info('Session summary saved');
                })
                .catch(function(error) {
                    $log.error('Failed to save session summary:', error);
                });
        }

        /**
         * Return to the case queue
         */
        function returnToQueue() {
            vm.completedSession = null;
            loadQuickReviewCases(); // Refresh the queue
        }

        /**
         * Helper function to calculate shift magnitude from vectors
         */
        function calculateShiftMagnitude(shiftVectors) {
            if (!shiftVectors || shiftVectors.length === 0) {
                return 0;
            }

            // Calculate 3D magnitude for 6DoF or 2D for 3DoF
            var totalMagnitude = 0;
            shiftVectors.forEach(function(vector) {
                totalMagnitude += Math.pow(vector.magnitude, 2);
            });

            return Math.sqrt(totalMagnitude);
        }

        /**
         * Format shift vectors for display overlay
         */
        function formatShiftVectors(rawVectors) {
            if (!rawVectors) return [];

            return rawVectors.map(function(vector) {
                return {
                    x: vector.display_x || 50, // Percentage position on video
                    y: vector.display_y || 50,
                    direction: vector.direction || 'right',
                    magnitude: vector.magnitude,
                    type: vector.type || 'translation' // translation or rotation
                };
            });
        }

        /**
         * Add case to batch approval queue
         */
        function addToBatchApproval(caseData) {
            $http.post('/api/batch-approval/add', {
                caseId: caseData.caseId,
                reviewedBy: getCurrentUser().id,
                reviewDate: new Date().toISOString()
            })
            .then(function(response) {
                $log.info('Case added to batch approval queue:', caseData.caseId);
            })
            .catch(function(error) {
                $log.error('Failed to add case to batch approval:', error);
            });
        }

        /**
         * Route case to traditional OIS queue
         */
        function routeToOISQueue(caseData) {
            $http.post('/api/ois-queue/add', {
                caseId: caseData.caseId,
                priority: 'normal',
                reason: 'Slideshow review - requires full review',
                routedBy: getCurrentUser().id,
                routeDate: new Date().toISOString()
            })
            .then(function(response) {
                $log.info('Case routed to OIS queue:', caseData.caseId);
            })
            .catch(function(error) {
                $log.error('Failed to route case to OIS queue:', error);
            });
        }

        /**
         * Generate session summary
         */
        function generateSessionSummary(completedCases) {
            var summary = {
                totalReviewed: completedCases.length,
                acceptableCount: 0,
                fullReviewCount: 0,
                annotatedCount: 0,
                averageReviewTime: 0,
                totalReviewTime: 0
            };

            completedCases.forEach(function(caseData) {
                if (caseData.classification === 'Acceptable') {
                    summary.acceptableCount++;
                } else if (caseData.classification === 'Full Review') {
                    summary.fullReviewCount++;
                }

                if (caseData.annotations && caseData.annotations.length > 0) {
                    summary.annotatedCount++;
                }

                summary.totalReviewTime += caseData.reviewDuration || 0;
            });

            if (summary.totalReviewed > 0) {
                summary.averageReviewTime = summary.totalReviewTime / summary.totalReviewed;
            }

            return summary;
        }

        /**
         * Get current user information
         */
        function getCurrentUser() {
            // This would typically come from an authentication service
            return {
                id: 'user123',
                name: 'Dr. Smith',
                role: 'radiation_oncologist'
            };
        }
    }

    // Example HTML template usage:
    /*
    <div ng-controller="SlideshowExampleController as vm">
        <!-- Loading state -->
        <div ng-if="vm.isLoading" class="loading-spinner">
            Loading Quick Review cases...
        </div>

        <!-- Case queue overview -->
        <div ng-if="!vm.showSlideshow && !vm.completedSession && !vm.isLoading">
            <h2>Quick Review Queue</h2>
            <p>{{vm.quickReviewCases.length}} cases pending review</p>

            <button ng-click="vm.startSlideshowReview()"
                    ng-disabled="vm.quickReviewCases.length === 0"
                    class="btn btn-primary">
                Start Slide Show Review
            </button>
        </div>

        <!-- Slideshow viewer -->
        <slideshow-viewer ng-if="vm.showSlideshow"
                         cases="vm.quickReviewCases"
                         on-classification="vm.onCaseClassification(case, classification, index)"
                         on-annotation="vm.onCaseAnnotation(case, annotation)"
                         on-exit="vm.onSlideshowExit(completedCases, totalCases)">
        </slideshow-viewer>

        <!-- Session completion summary -->
        <div ng-if="vm.completedSession" class="session-summary">
            <h2>Review Session Complete</h2>
            <p>Reviewed {{vm.completedSession.completedCases.length}} of {{vm.completedSession.totalCases}} cases</p>
            <p>Completion Rate: {{vm.completedSession.completionRate | number:1}}%</p>

            <div class="summary-stats">
                <div>Acceptable: {{vm.completedSession.summary.acceptableCount}}</div>
                <div>Full Review: {{vm.completedSession.summary.fullReviewCount}}</div>
                <div>Annotated: {{vm.completedSession.summary.annotatedCount}}</div>
                <div>Avg Review Time: {{vm.completedSession.summary.averageReviewTime | number:1}}s</div>
            </div>

            <button ng-click="vm.returnToQueue()" class="btn btn-primary">
                Return to Queue
            </button>
        </div>
    </div>
    */

})();