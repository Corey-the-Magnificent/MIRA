/**
 * MIRA Main Controller
 * Controls the overall application flow and slideshow integration
 */

(function() {
    'use strict';

    angular.module('mira.controllers')
        .controller('MainController', MainController);

    MainController.$inject = ['$scope', '$timeout', '$log', 'CaseService'];

    function MainController($scope, $timeout, $log, CaseService) {
        var vm = this;

        // Application state
        vm.isReady = false;
        vm.isLoading = false;
        vm.loadingMessage = '';
        vm.hasError = false;
        vm.errorMessage = '';

        // User information
        vm.currentUser = {
            name: 'Dr. Smith',
            role: 'Radiation Oncologist',
            id: 'user123'
        };

        // Slideshow state
        vm.quickReviewCases = [];
        vm.showSlideshow = false;
        vm.completedSession = null;

        // Public methods
        vm.startSlideshowReview = startSlideshowReview;
        vm.refreshCases = refreshCases;
        vm.onCaseClassification = onCaseClassification;
        vm.onCaseAnnotation = onCaseAnnotation;
        vm.onSlideshowExit = onSlideshowExit;
        vm.returnToQueue = returnToQueue;
        vm.exportSession = exportSession;
        vm.reloadApplication = reloadApplication;
        vm.getHighPriorityCases = getHighPriorityCases;
        vm.testCountdown = testCountdown;

        // Countdown timer test state
        vm.showCountdown = false;
        vm.countdownPatientName = '';
        vm.countdownAnatomy = '';

        // Initialize
        init();

        function init() {
            vm.loadingMessage = 'Initializing application...';
            vm.isLoading = true;

            console.log('MainController initializing...');

            // Hide loading screen and show main app
            $timeout(function() {
                var loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.style.display = 'none';
                }
                vm.isReady = true;
                console.log('MainController ready, loading data...');
                loadInitialData();
            }, 500);
        }

        function loadInitialData() {
            vm.loadingMessage = 'Loading Quick Review cases...';

            CaseService.getQuickReviewCases()
                .then(function(cases) {
                    vm.quickReviewCases = cases;
                    $log.info('Loaded', cases.length, 'Quick Review cases');
                })
                .catch(function(error) {
                    vm.hasError = true;
                    vm.errorMessage = 'Failed to load Quick Review cases: ' + error.message;
                    $log.error('Error loading cases:', error);
                })
                .finally(function() {
                    vm.isLoading = false;
                });
        }

        function startSlideshowReview() {
            if (vm.quickReviewCases.length === 0) {
                $log.warn('No cases available for review');
                return;
            }

            $log.info('Starting slideshow review for', vm.quickReviewCases.length, 'cases');
            vm.showSlideshow = true;
        }

        function refreshCases() {
            vm.loadingMessage = 'Refreshing case queue...';
            vm.isLoading = true;

            CaseService.getQuickReviewCases()
                .then(function(cases) {
                    vm.quickReviewCases = cases;
                    $log.info('Refreshed queue with', cases.length, 'cases');
                })
                .catch(function(error) {
                    $log.error('Error refreshing cases:', error);
                    // Show temporary error message
                    vm.errorMessage = 'Failed to refresh cases';
                    $timeout(function() {
                        vm.errorMessage = '';
                    }, 3000);
                })
                .finally(function() {
                    vm.isLoading = false;
                });
        }

        function onCaseClassification(caseData, classification, index) {
            $log.info('Case classified:', caseData.patientId, 'as', classification);

            // Send to backend service
            CaseService.classifyCase(caseData.caseId, classification, {
                reviewDuration: caseData.reviewDuration,
                reviewer: vm.currentUser.id,
                timestamp: new Date().toISOString()
            })
            .then(function() {
                $log.info('Classification saved successfully');
            })
            .catch(function(error) {
                $log.error('Failed to save classification:', error);
            });
        }

        function onCaseAnnotation(caseData, annotation) {
            $log.info('Annotation added for case:', caseData.patientId);

            CaseService.addAnnotation(caseData.caseId, {
                text: annotation,
                reviewer: vm.currentUser.id,
                timestamp: new Date().toISOString()
            })
            .then(function() {
                $log.info('Annotation saved successfully');
            })
            .catch(function(error) {
                $log.error('Failed to save annotation:', error);
            });
        }

        function onSlideshowExit(completedCases, totalCases) {
            vm.showSlideshow = false;

            vm.completedSession = {
                completedCases: completedCases,
                totalCases: totalCases,
                completionRate: (completedCases.length / totalCases) * 100,
                sessionEndTime: new Date(),
                summary: generateSessionSummary(completedCases)
            };

            $log.info('Slideshow session completed');

            // Save session to backend
            CaseService.saveSession(vm.completedSession)
                .then(function() {
                    $log.info('Session saved successfully');
                })
                .catch(function(error) {
                    $log.error('Failed to save session:', error);
                });
        }

        function returnToQueue() {
            vm.completedSession = null;
            refreshCases();
        }

        function exportSession() {
            if (!vm.completedSession) return;

            // Generate CSV export
            var csvContent = generateSessionCSV(vm.completedSession);
            var blob = new Blob([csvContent], { type: 'text/csv' });
            var url = window.URL.createObjectURL(blob);

            var a = document.createElement('a');
            a.href = url;
            a.download = 'mira-session-' + new Date().toISOString().split('T')[0] + '.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            $log.info('Session report exported');
        }

        function reloadApplication() {
            window.location.reload();
        }

        function getHighPriorityCases() {
            return vm.quickReviewCases.filter(function(caseData) {
                return caseData.priority === 'high' || caseData.shiftMagnitude > 1.0;
            });
        }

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

        function testCountdown() {
            // Test the countdown timer with sample patient data
            if (vm.quickReviewCases.length > 0) {
                var firstCase = vm.quickReviewCases[0];
                vm.countdownPatientName = firstCase.patientName || firstCase.patientId;
                vm.countdownAnatomy = firstCase.treatmentSite;
            } else {
                vm.countdownPatientName = 'Test Patient';
                vm.countdownAnatomy = 'Brain';
            }

            vm.showCountdown = true;
            $log.info('Testing countdown timer for:', vm.countdownPatientName);
        }

        function onCountdownComplete() {
            $log.info('Countdown completed, starting slideshow');
            vm.showCountdown = false;
            vm.startSlideshowReview();
        }

        function onCountdownSkip() {
            $log.info('Countdown skipped by user');
            vm.showCountdown = false;
            vm.startSlideshowReview();
        }

        vm.onCountdownComplete = onCountdownComplete;
        vm.onCountdownSkip = onCountdownSkip;

        function generateSessionCSV(session) {
            var lines = [
                'Patient ID,Treatment Site,Shift Magnitude,Classification,Review Duration,Annotations',
            ];

            session.completedCases.forEach(function(caseData) {
                var annotationCount = caseData.annotations ? caseData.annotations.length : 0;
                lines.push([
                    caseData.patientId,
                    caseData.treatmentSite,
                    caseData.shiftMagnitude,
                    caseData.classification,
                    caseData.reviewDuration || 0,
                    annotationCount
                ].join(','));
            });

            return lines.join('\n');
        }

        // Handle application errors
        $scope.$on('$routeChangeError', function(event, current, previous, rejection) {
            vm.hasError = true;
            vm.errorMessage = 'Navigation error: ' + rejection;
            $log.error('Route change error:', rejection);
        });

        // Clean up on scope destroy
        $scope.$on('$destroy', function() {
            $log.info('MainController destroyed');
        });
    }
})();