/**
 * MIRA Slide Show Viewer - Simplified Version
 * A working version without complex module dependencies
 */

// Import styles
import './styles/app.scss';

console.log('MIRA app starting...');

// Hide loading screen immediately when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, hiding loading screen...');

    setTimeout(function() {
        var loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
            console.log('Loading screen hidden');
        }
    }, 100);
});

// Import Video.js and seek buttons plugin
import videojs from 'video.js';
import 'videojs-seek-buttons';

// Import AngularJS
import angular from 'angular';

// Make Video.js available globally
window.videojs = videojs;

// Make Angular available globally
window.angular = angular;

// Simple AngularJS application
(function() {
    'use strict';

    console.log('Creating Angular module...');

    // Create main application with ng dependency
    var app = angular.module('mira', ['ng']);

    // Add autofocus directive to properly handle focus
    app.directive('autoFocus', ['$timeout', '$interval', function($timeout, $interval) {
        return {
            restrict: 'A',
            link: function(scope, element, attrs) {
                var el = element[0];
                var focusInterval = null;

                // Function to check if element is visible
                function isVisible(elem) {
                    return !!(elem.offsetWidth || elem.offsetHeight || elem.getClientRects().length);
                }

                // Function to focus the element
                function focusElement() {
                    if (isVisible(el) && document.activeElement !== el) {
                        el.focus();
                        el.select();
                        console.log('AutoFocus: Element focused');
                    }
                }

                // Aggressive focus management - keep focus for first 2 seconds
                function maintainFocus() {
                    // Initial focus
                    focusElement();

                    // Set up interval to maintain focus
                    var intervalCount = 0;
                    focusInterval = $interval(function() {
                        if (document.activeElement !== el && isVisible(el)) {
                            console.log('AutoFocus: Refocusing element');
                            el.focus();
                        }

                        intervalCount++;
                        // Stop after 2 seconds (20 checks at 100ms intervals)
                        if (intervalCount >= 20) {
                            $interval.cancel(focusInterval);
                            console.log('AutoFocus: Focus maintenance complete');
                        }
                    }, 100);
                }

                // Start focusing after element is rendered
                $timeout(maintainFocus, 150);

                // Clean up on destroy
                scope.$on('$destroy', function() {
                    if (focusInterval) {
                        $interval.cancel(focusInterval);
                    }
                });
            }
        };
    }]);

    // Add countdown timer component
    app.component('countdownTimer', {
        template: `
            <div class="countdown-overlay" ng-if="$ctrl.isVisible">
                <div class="countdown-container">
                    <div class="countdown-number" ng-class="{'countdown-animate': $ctrl.animate}">
                        {{ $ctrl.currentCount }}
                    </div>
                    <div class="patient-info" ng-if="$ctrl.patientName">
                        <div class="patient-label">Next Patient</div>
                        <div class="patient-name">{{ $ctrl.patientName }}</div>
                        <div class="patient-anatomy" ng-if="$ctrl.anatomy">
                            {{ $ctrl.anatomy }}
                        </div>
                    </div>
                    <div class="countdown-hint">
                        Press any key to skip
                    </div>
                </div>
            </div>
        `,
        controller: CountdownController,
        controllerAs: '$ctrl',
        scope: {}, // Create isolated scope
        bindings: {
            duration: '<',        // Countdown duration in seconds (default: 3)
            patientName: '<',     // Patient name to display
            anatomy: '<',         // Treatment site/anatomy
            onComplete: '&',      // Callback when countdown completes
            onSkip: '&',         // Callback when countdown is skipped
            autoStart: '<'        // Start automatically on init (default: true)
        }
    });

    CountdownController.$inject = ['$scope', '$timeout', '$document'];

    function CountdownController($scope, $timeout, $document) {
        var vm = this;
        var countdownTimer = null;
        var keyHandler = null;

        // Component state
        vm.isVisible = false;
        vm.currentCount = 3;
        vm.animate = false;

        // Lifecycle hooks
        vm.$onInit = init;
        vm.$onDestroy = cleanup;
        vm.$onChanges = onChanges;

        // Public methods
        vm.start = start;
        vm.stop = stop;
        vm.reset = reset;

        function init() {
            // Set default duration if not provided
            vm.duration = vm.duration || 3;

            // Validate duration range (1-5 seconds)
            if (vm.duration < 1) vm.duration = 1;
            if (vm.duration > 5) vm.duration = 5;

            console.log('Countdown Timer: Initializing with autoStart =', vm.autoStart);

            // Listen for custom start-countdown events
            $document.on('start-countdown', function(event) {
                console.log('Countdown Timer: Received start-countdown event', event.detail);
                if (event.detail && event.detail.patientName) {
                    vm.patientName = event.detail.patientName;
                }
                start();
            });

            // Auto-start if explicitly enabled (default false for manual control)
            if (vm.autoStart === true) {
                $timeout(function() {
                    // Only start if we have patient data
                    if (vm.patientName && vm.patientName.trim() !== '') {
                        console.log('Countdown Timer: Auto-starting with patient:', vm.patientName);
                        start();
                    } else {
                        console.log('Countdown Timer: Waiting for patient data...');
                        // Wait a bit longer for patient data to load
                        $timeout(function() {
                            if (vm.patientName && vm.patientName.trim() !== '') {
                                console.log('Countdown Timer: Starting after delay with patient:', vm.patientName);
                                start();
                            } else {
                                console.log('Countdown Timer: No patient data available, starting anyway');
                                start();
                            }
                        }, 1000);
                    }
                }, 100);
            }
        }

        function onChanges(changes) {
            // Update patient info if changed
            if (changes.patientName && !changes.patientName.isFirstChange()) {
                // Patient changed, reset if needed
                if (vm.isVisible) {
                    reset();
                    start();
                }
            }
        }

        function start() {
            if (vm.isVisible) return; // Already running

            console.log('Countdown Timer: Starting countdown for', vm.patientName || 'session');

            vm.isVisible = true;
            vm.currentCount = vm.duration;
            vm.animate = false;

            // Setup keyboard handler for skip
            setupKeyHandler();

            // Start countdown
            runCountdown();
        }

        function runCountdown() {
            if (vm.currentCount > 0) {
                // Trigger animation
                vm.animate = true;

                // Schedule next count
                countdownTimer = $timeout(function() {
                    vm.currentCount--;
                    vm.animate = false;

                    if (vm.currentCount > 0) {
                        $timeout(function() {
                            runCountdown();
                        }, 50); // Small delay for animation reset
                    } else {
                        // Countdown complete
                        complete();
                    }
                }, 950); // Slightly less than 1 second for smooth animation
            }
        }

        function stop() {
            if (countdownTimer) {
                $timeout.cancel(countdownTimer);
                countdownTimer = null;
            }

            vm.isVisible = false;
            vm.animate = false;
            removeKeyHandler();
        }

        function reset() {
            stop();
            vm.currentCount = vm.duration;
        }

        function complete() {
            console.log('Countdown Timer: Countdown complete');
            stop();

            // Trigger completion callback
            if (vm.onComplete) {
                console.log('Countdown Timer: Calling onComplete callback');
                $timeout(function() {
                    vm.onComplete();
                });
            } else {
                console.error('Countdown Timer: onComplete callback not found!');
            }
        }

        function skip() {
            console.log('Countdown Timer: Skipped by user');
            stop();

            // Trigger skip callback
            if (vm.onSkip) {
                console.log('Countdown Timer: Calling onSkip callback');
                $timeout(function() {
                    vm.onSkip();
                });
            } else {
                console.error('Countdown Timer: onSkip callback not found!');
            }
        }

        function setupKeyHandler() {
            keyHandler = function(event) {
                // Skip on any key press when countdown is visible
                if (vm.isVisible) {
                    event.preventDefault();
                    event.stopPropagation(); // Stop the event from bubbling to slideshow handler
                    skip();
                }
            };

            $document.on('keydown', keyHandler);
        }

        function removeKeyHandler() {
            if (keyHandler) {
                $document.off('keydown', keyHandler);
                keyHandler = null;
            }
        }

        function cleanup() {
            stop();
            removeKeyHandler();
        }
    }

    // Main controller
    app.controller('MainController', ['$scope', '$timeout', '$http', '$location', function($scope, $timeout, $http, $location) {
        var vm = this;

        // Initialize properties
        vm.isReady = false;
        vm.isLoading = false;
        vm.hasError = false;
        vm.errorMessage = '';
        vm.quickReviewCases = [];
        vm.completedSession = null;
        vm.isInTaskCreationMode = false; // Track if showing task creation dialog

        // Session timing tracking
        vm.sessionStartTime = null;

        // Routing functions
        vm.isHomePage = function() {
            return $location.path() === '/' || $location.path() === '';
        };

        vm.isSlideshowPage = function() {
            var isSlideshow = $location.path() === '/slideshow';
            console.log('isSlideshowPage check - path:', $location.path(), 'isSlideshow:', isSlideshow);
            return isSlideshow;
        };

        vm.isSummaryPage = function() {
            return $location.path() === '/summary';
        };

        vm.isShowingTaskCreation = function() {
            // This will be true when showing the approval dialog OR when reviewing FR tasks
            return vm.isInTaskCreationMode;
        };

        vm.currentUser = {
            name: 'Dr. Smith',
            role: 'Radiation Oncologist'
        };

        // Methods
        vm.startSlideshowReview = startSlideshowReview;
        vm.refreshCases = refreshCases;
        vm.onCaseClassification = onCaseClassification;
        vm.onCaseAnnotation = onCaseAnnotation;
        vm.onSlideshowExit = onSlideshowExit;
        vm.returnToQueue = returnToQueue;
        vm.reloadApplication = reloadApplication;
        vm.onTaskCreationModeChange = onTaskCreationModeChange;
        vm.getHighPriorityCases = getHighPriorityCases;
        vm.selectTask = selectTask;
        vm.resetSession = resetSession;

        // Initialize
        init();

        function init() {
            console.log('MainController initializing...');

            // Initialize routing - set default route to slideshow
            if ($location.path() === '' || $location.path() === '/') {
                $location.path('/slideshow');
            }

            // App is ready immediately
            vm.isReady = true;
            console.log('App ready flag set to:', vm.isReady);

            // Load data
            loadMockData();
        }

        function loadMockData() {
            console.log('Loading mock data...');
            vm.isLoading = true;

            // Simulate API delay
            $timeout(function() {
                vm.quickReviewCases = [
                    {
                        caseId: 'CASE_001',
                        patientId: 'DENTON_001',
                        patientName: 'Margaret Denton',
                        treatmentSite: 'Head & Neck',
                        treatmentDate: '2025-09-22',
                        shiftX: 0.45,
                        shiftY: 0.35,
                        shiftZ: 0.62,
                        videoPath: 'videos/slideshow/Denton-Margaret_OLR_automation.mp4',
                        avatarPath: 'development/frontend/examples/DENTON_headshot.png',
                        shiftVectors: [
                            { x: 45, y: 35, direction: 'right', magnitude: 0.8 }
                        ],
                        reviewDuration: 10,
                        priority: 'normal'
                    },
                    {
                        caseId: 'CASE_002',
                        patientId: 'LONG_002',
                        patientName: 'Henry Long',
                        treatmentSite: 'Tonsil',
                        treatmentDate: '2025-09-22',
                        shiftX: 0.30,
                        shiftY: 0.70,
                        shiftZ: 0.85,
                        videoPath: 'videos/slideshow/Long-Henry_OLR_automation.mp4',
                        avatarPath: 'development/frontend/examples/LONG_headshot.jpg',
                        shiftVectors: [
                            { x: 30, y: 70, direction: 'down', magnitude: 1.1 }
                        ],
                        reviewDuration: 15,
                        priority: 'high'
                    },
                    {
                        caseId: 'CASE_003',
                        patientId: 'PEARLMAN_003',
                        patientName: 'Samuel Pearlman',
                        treatmentSite: 'Prostate',
                        treatmentDate: '2025-09-22',
                        shiftX: 0.25,
                        shiftY: 0.15,
                        shiftZ: 0.82,
                        videoPath: 'videos/slideshow/Pearlman-Samuel_OLR_automation.mp4',
                        avatarPath: 'development/frontend/examples/PEARLMAN_headshot.png',
                        reviewDuration: 8,
                        priority: 'normal'
                    },
                    {
                        caseId: 'CASE_004',
                        patientId: 'PELTZ_004',
                        patientName: 'Reginald Peltz',
                        treatmentSite: 'Colon',
                        treatmentDate: '2025-09-22',
                        shiftX: 0.10,
                        shiftY: 0.10,
                        shiftZ: 0.10,
                        videoPath: 'videos/slideshow/Peltz-Reginald_OLR_automation.mp4',
                        avatarPath: 'development/frontend/examples/PELTZ_headshot.png',
                        reviewDuration: 10,
                        priority: 'normal'
                    }
                ];

                // Calculate shift magnitude for each case using formula: S = sqrt(x² + y² + z²)
                vm.quickReviewCases.forEach(function(c) {
                    c.shiftMagnitude = Math.sqrt(
                        Math.pow(c.shiftX, 2) +
                        Math.pow(c.shiftY, 2) +
                        Math.pow(c.shiftZ, 2)
                    );
                    console.log('Case ' + c.patientName + ' shift magnitude: ' + c.shiftMagnitude.toFixed(2) + 'cm' +
                        ' (from shifts: x=' + c.shiftX + ', y=' + c.shiftY + ', z=' + c.shiftZ + ')');
                });

                // Patient tasks data for sidebar - preserve existing status changes
                var defaultPatientTasks = [
                    {
                        id: 'TASK001',
                        taskName: 'Review Brain Session',
                        patientName: 'SHANNON FLEMING',
                        captureDate: 'Dec 16, 2022',
                        status: 'Quick Review',
                        statusLetter: 'Q',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video',
                        selected: false
                    },
                    {
                        id: 'TASK002',
                        taskName: 'Review Thoracic Session',
                        patientName: 'COREY GARDNER',
                        captureDate: 'Mar 11, 2025',
                        status: 'Quick Review',
                        statusLetter: 'Q',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video',
                        selected: false
                    },
                    {
                        id: 'TASK003',
                        taskName: 'Review Pelvic Session',
                        patientName: 'FELIPE BOWEN',
                        captureDate: 'Apr 4, 2025',
                        status: 'Quick Review',
                        statusLetter: 'Q',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video',
                        selected: false
                    },
                    {
                        id: 'TASK004',
                        taskName: 'Test HD Video Playback',
                        patientName: 'Test_HD',
                        captureDate: 'Sep 21, 2025',
                        status: 'Quick Review',
                        statusLetter: 'Q',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video',
                        selected: false
                    },
                    {
                        id: 'TASK005',
                        taskName: 'Test 4K Video Playback',
                        patientName: 'Test_4K',
                        captureDate: 'Sep 21, 2025',
                        status: 'Quick Review',
                        statusLetter: 'Q',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video',
                        selected: false
                    }
                ];

                // If patientTasks already exists, preserve the status changes
                if (vm.patientTasks && vm.patientTasks.length > 0) {
                    console.log('Preserving existing patient task statuses...');
                    defaultPatientTasks.forEach(function(defaultTask) {
                        var existingTask = vm.patientTasks.find(function(task) {
                            return task.id === defaultTask.id;
                        });
                        if (existingTask) {
                            // Preserve the status changes
                            defaultTask.status = existingTask.status;
                            defaultTask.statusLetter = existingTask.statusLetter;
                            defaultTask.statusClass = existingTask.statusClass;
                            console.log('Preserved status for', defaultTask.id, ':', defaultTask.status);
                        }
                    });
                }

                vm.patientTasks = defaultPatientTasks;

                vm.isLoading = false;
                console.log('Loaded', vm.quickReviewCases.length, 'cases and', vm.patientTasks.length, 'tasks');
            }, 1000);
        }

        function startSlideshowReview() {
            console.log('=== Starting slideshow review ===');
            console.log('Current path before navigation:', $location.path());

            // Track session start time when starting the slideshow
            vm.sessionStartTime = new Date();
            console.log('Session start time tracked in main controller:', vm.sessionStartTime);

            $location.path('/slideshow');
            console.log('Current path after navigation:', $location.path());
            console.log('Is slideshow page?', vm.isSlideshowPage());
        }

        function refreshCases() {
            loadMockData();
        }

        function onCaseClassification(caseData, classification, index) {
            console.log('Case classified:', caseData.patientId, 'as', classification);

            // Store the classification for later use when updating task statuses
            if (!vm.sessionClassifications) {
                vm.sessionClassifications = {};
            }
            vm.sessionClassifications[caseData.patientId] = classification;
            console.log('Stored classification for', caseData.patientId, ':', classification);
            console.log('Current session classifications:', vm.sessionClassifications);
        }

        function onCaseAnnotation(caseData, annotation) {
            console.log('Annotation added:', annotation);
        }

        function onTaskCreationModeChange(isShowing) {
            console.log('Task creation mode changed:', isShowing);
            vm.isInTaskCreationMode = isShowing;
        }

        function onSlideshowExit(completedCases, totalCases) {
            console.log('Slideshow completed - onSlideshowExit called');
            console.log('Completed cases:', completedCases);
            console.log('Total cases:', totalCases);
            console.log('Session classifications:', vm.sessionClassifications);

            // Track session end time (use current time)
            var sessionEndTime = new Date();

            // Calculate summary statistics
            var acceptableCount = 0;
            var fullReviewCount = 0;

            // Update patient task statuses based on classifications made during review
            if (vm.sessionClassifications) {
                console.log('Updating patient task statuses...');
                vm.patientTasks.forEach(function(task) {
                    var classification = vm.sessionClassifications[task.id];
                    if (classification) {
                        if (classification === 'Acceptable') {
                            task.status = 'Acceptable';
                            task.statusLetter = 'A';
                            task.statusClass = 'status-acceptable';
                            acceptableCount++;
                        } else if (classification === 'Full Review') {
                            task.status = 'Full Review';
                            task.statusLetter = 'F';
                            task.statusClass = 'status-full-review';
                            fullReviewCount++;
                        }
                        console.log('Updated task', task.id, 'status to', task.status);
                    }
                });

                // Clear the session classifications
                vm.sessionClassifications = {};
            } else {
                console.log('No session classifications found');
            }

            // Calculate average review time
            var totalReviewTime = 0;
            if (vm.sessionStartTime && sessionEndTime) {
                totalReviewTime = (sessionEndTime - vm.sessionStartTime) / 1000; // Convert to seconds
                console.log('Total review time calculated:', totalReviewTime, 'seconds');
            } else {
                console.log('Missing timing data - sessionStartTime:', vm.sessionStartTime, 'sessionEndTime:', sessionEndTime);
            }
            var averageReviewTime = completedCases.length > 0 ? totalReviewTime / completedCases.length : 0;
            console.log('Average review time:', averageReviewTime, 'seconds per case');

            $location.path('/summary');
            vm.completedSession = {
                completedCases: completedCases,
                totalCases: totalCases,
                completionRate: (completedCases.length / totalCases) * 100,
                summary: {
                    acceptableCount: acceptableCount,
                    fullReviewCount: fullReviewCount,
                    averageReviewTime: averageReviewTime,
                    totalReviewTime: totalReviewTime
                }
            };

            console.log('Session summary:', vm.completedSession.summary);
        }

        function returnToQueue() {
            vm.completedSession = null;
            refreshCases();
        }

        function resetSession() {
            console.log('Resetting session and starting new slideshow');

            // Reset all patient tasks to Quick Review status
            vm.patientTasks.forEach(function(task) {
                task.status = 'Quick Review';
                task.statusLetter = 'Q';
                task.statusClass = 'status-quick-review';
                task.selected = false;
            });

            // Clear session data
            vm.completedSession = null;
            vm.sessionClassifications = {};
            vm.sessionStartTime = null;

            // Navigate directly to slideshow instead of homepage
            // The slideshow will show the play button since it's a fresh start
            $location.path('/slideshow');

            console.log('Session reset - navigating to slideshow with play button');
        }

        function reloadApplication() {
            window.location.reload();
        }

        function getHighPriorityCases() {
            return vm.quickReviewCases.filter(function(c) {
                // Calculate magnitude if not already present
                if (!c.shiftMagnitude && c.shiftX !== undefined) {
                    c.shiftMagnitude = Math.sqrt(
                        Math.pow(c.shiftX, 2) +
                        Math.pow(c.shiftY, 2) +
                        Math.pow(c.shiftZ, 2)
                    );
                }
                return c.priority === 'high' || c.shiftMagnitude > 1.0;
            });
        }

        function selectTask(task) {
            console.log('Selected task:', task);
            // Clear previous selection
            vm.patientTasks.forEach(function(t) {
                t.selected = false;
            });
            // Select current task
            task.selected = true;
        }
    }]);

    // Simple slideshow component
    app.component('slideshowViewer', {
        template: `
            <div class="slideshow-viewer-wrapper">
                <!-- Initial Play Button Overlay -->
                <div class="slideshow-initial-overlay" ng-if="!$ctrl.hasStarted">
                    <div class="play-button-container">
                        <button class="play-button-large" ng-click="$ctrl.startSlideshow()">
                            <i class="fas fa-play"></i>
                        </button>
                        <div class="play-instructions">
                            <p>Click to Start Slideshow Review</p>
                            <small>Use keyboard controls during playback</small>
                        </div>
                    </div>
                </div>

                <!-- Patient Task List (Left Sidebar) -->
                <div class="patient-tasklist" ng-show="$ctrl.hasStarted">
                    <div class="tasklist-header">
                        <div class="header-left">
                            <i class="fas fa-user"></i>
                            <span>My Review Tasks</span>
                        </div>
                        <div class="header-right">
                            <i class="fas fa-bookmark"></i>
                        </div>
                    </div>

                    <div class="tasklist-body">
                        <div class="task-row"
                             ng-repeat="case in $ctrl.sortedCases track by case.caseId"
                             ng-class="{
                                 'active': $ctrl.currentCaseIndex === $index,
                                 'completed': case.classification
                             }">

                            <div class="task-icon">
                                <i class="fas fa-video"></i>
                            </div>

                            <div class="task-content">
                                <div class="task-date">{{case.treatmentDate | date:'MM/dd/yyyy'}}</div>
                                <div class="task-title">Review {{case.treatmentSite}}</div>
                                <div class="task-patient">{{case.patientName | uppercase}}</div>
                            </div>

                            <div class="task-status">
                                <span ng-if="!case.classification" class="status-qr">QR</span>
                                <span ng-if="case.classification === 'Acceptable'" class="status-a">A</span>
                                <span ng-if="case.classification === 'Full Review'" class="status-fr">FR</span>
                            </div>
                        </div>
                    </div>

                    <!-- Bottom Button Section -->
                    <div class="sidebar-bottom-button" ng-if="$ctrl.showBottomButton">
                        <button class="btn btn-secondary"
                                ng-click="$ctrl.restartDemo()">
                            <i class="fas fa-redo"></i>
                            Restart Demo
                        </button>
                    </div>
                </div>

                <!-- Main Viewer Area -->
                <div class="slideshow-viewer" ng-show="$ctrl.hasStarted">
                    <!-- Countdown Timer -->
                    <countdown-timer
                        duration="3"
                        patient-name="$ctrl.getCurrentCase() ? $ctrl.getCurrentCase().patientName : ''"
                        anatomy="$ctrl.getCurrentCase() ? $ctrl.getCurrentCase().treatmentSite : ''"
                        on-complete="$ctrl.onCountdownComplete()"
                        on-skip="$ctrl.onCountdownSkip()"
                        auto-start="false">
                    </countdown-timer>

                    <!-- Session Complete Overlay -->
                    <div class="session-complete-overlay" ng-if="$ctrl.showCompletionSummary">
                        <div class="session-complete-container">
                            <div class="trophy-icon">
                                <i class="fas fa-trophy"></i>
                            </div>
                            <h2 class="completion-title">Review Session Complete</h2>

                            <div class="completion-stats">
                                <div class="stat-row">
                                    <div class="stat-item">
                                        <span class="stat-number">{{$ctrl.completionData.completedCount}}</span>
                                        <span class="stat-label">Cases Reviewed</span>
                                    </div>
                                    <div class="stat-item">
                                        <span class="stat-number">{{$ctrl.completionData.acceptableCount}}</span>
                                        <span class="stat-label">Acceptable</span>
                                    </div>
                                    <div class="stat-item">
                                        <span class="stat-number">{{$ctrl.completionData.fullReviewCount}}</span>
                                        <span class="stat-label">Full Review</span>
                                    </div>
                                </div>

                                <div class="completion-rate-container">
                                    <span class="rate-label">Completion Rate</span>
                                    <div class="rate-bar">
                                        <div class="rate-fill" ng-style="{'width': $ctrl.completionData.completionRate + '%'}"></div>
                                    </div>
                                    <span class="rate-text">{{$ctrl.completionData.completionRate | number:0}}%</span>
                                </div>

                                <div class="time-stats">
                                    <i class="fas fa-clock"></i>
                                    <span>Total Review Time: {{$ctrl.completionData.totalTime | number:1}}s</span>
                                </div>
                            </div>

                            <div class="completion-actions">
                                <!-- FIRST APPEARANCE: Only show approval button -->
                                <button class="btn btn-primary"
                                        ng-if="$ctrl.hasAcceptableCases() && !$ctrl.hasApprovedCases"
                                        ng-click="$ctrl.approveAcceptableSessions()">
                                    Approve all 'Acceptable' sessions
                                </button>

                                <!-- AFTER APPROVAL: Show FR task creation and Restart Demo buttons -->
                                <button class="btn btn-primary"
                                        ng-if="$ctrl.hasFullReviewCases() && $ctrl.hasApprovedCases"
                                        ng-click="$ctrl.createFullReviewTasks()">
                                    <i class="fas fa-robot"></i>
                                    Create Full Review Tasks
                                </button>

                                <button class="btn btn-secondary"
                                        ng-if="$ctrl.hasApprovedCases"
                                        ng-click="$ctrl.restartDemo()">
                                    <i class="fas fa-redo"></i>
                                    Restart Demo
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Approval Dialog -->
                    <div class="approval-dialog-overlay" ng-if="$ctrl.showApprovalDialog">
                        <div class="approval-dialog-container">
                            <h2 class="approval-title">Approve Acceptable Sessions</h2>

                            <div class="approval-patient-list">
                                <h3>Patients to Approve:</h3>
                                <div class="approval-patient-item" ng-repeat="case in $ctrl.getAcceptableCases()">
                                    <i class="fas fa-check-circle"></i>
                                    <span class="patient-info">
                                        {{case.patientName}} - {{case.treatmentSite}} ({{case.shiftMagnitude | number:2}}cm)
                                    </span>
                                </div>
                            </div>

                            <div class="approval-auth-section">
                                <div class="auth-user">
                                    User: radonc@medlever.com
                                </div>
                                <div class="auth-password">
                                    <label>Enter Password:</label>
                                    <input type="password"
                                           id="approval-password-input"
                                           ng-model="$ctrl.password"
                                           ng-model-options="{ updateOn: 'blur', debounce: 0 }"
                                           placeholder="Enter password"
                                           ng-keydown="$ctrl.handlePasswordKeydown($event)"
                                           ng-keyup="$event.keyCode === 13 && $ctrl.confirmApproval()"
                                           ng-focus="$ctrl.passwordFieldFocused = true"
                                           ng-blur="$ctrl.passwordFieldFocused = false"
                                           auto-focus>
                                </div>
                            </div>

                            <div class="approval-actions">
                                <button class="btn btn-primary" ng-click="$ctrl.confirmApproval()">
                                    Approve
                                </button>
                                <button class="btn btn-secondary" ng-click="$ctrl.cancelApproval()">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- FR Tasks Created Completion Screen -->
                    <div class="session-complete-overlay" ng-if="$ctrl.showFRTasksCompleted">
                        <div class="session-complete-container">
                            <div class="trophy-icon">
                                <i class="fas fa-check-circle"></i>
                            </div>
                            <h2 class="completion-title">Full Review Tasks Created</h2>

                            <div class="completion-stats">
                                <div class="stat-row">
                                    <div class="stat-item">
                                        <span class="stat-number">{{$ctrl.frTasksCreatedCount}}</span>
                                        <span class="stat-label">Tasks Created</span>
                                    </div>
                                </div>

                                <div class="completion-message">
                                    All Full Review tasks have been successfully created in the Varian system.
                                    The appropriate radiation oncologists have been notified.
                                </div>
                            </div>

                            <div class="completion-actions">
                                <button class="btn btn-primary"
                                        ng-click="$ctrl.restartDemo()">
                                    <i class="fas fa-redo"></i>
                                    Restart Demo
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="case-header">
                        <div class="patient-photo-container">
                            <div class="patient-photo">
                                <img ng-if="$ctrl.getCurrentCase().avatarPath"
                                     ng-src="{{$ctrl.getCurrentCase().avatarPath}}"
                                     alt="{{$ctrl.getCurrentCase().patientName}}"
                                     style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
                                <span ng-if="!$ctrl.getCurrentCase().avatarPath" class="patient-initials">{{$ctrl.getPatientInitials()}}</span>
                            </div>
                        </div>
                        <div class="patient-details-container">
                            <div class="patient-name">{{$ctrl.getCurrentCase().patientName | uppercase}}</div>
                            <div class="patient-metadata">
                                <span class="anatomy-label">Anatomy: {{$ctrl.getCurrentCase().treatmentSite}}</span>
                                <span class="divider">|</span>
                                <span class="shift-label">Shift: ({{$ctrl.getCurrentCase().shiftX | number:2}}, {{$ctrl.getCurrentCase().shiftY | number:2}}, {{$ctrl.getCurrentCase().shiftZ | number:2}})</span>
                            </div>
                        </div>
                        <div class="case-counter">
                            <span class="case-number" ng-if="!$ctrl.isInFRTaskMode">Case {{$ctrl.currentCaseIndex + 1}} of {{$ctrl.cases.length}}</span>
                            <span class="case-number" ng-if="$ctrl.isInFRTaskMode">Task {{$ctrl.currentFRTaskIndex + 1}} of {{$ctrl.totalFRTasks}}</span>
                        </div>
                        <div class="playback-status">
                            <div class="status-indicator" ng-class="{'playing': $ctrl.isPlaying, 'paused': !$ctrl.isPlaying}">
                                <span ng-if="$ctrl.isPlaying">Speed: {{$ctrl.playbackSpeed | number:1}}x</span>
                                <span ng-if="!$ctrl.isPlaying">Paused</span>
                            </div>
                        </div>
                    </div>

                <div class="video-container">
                    <video id="slideshow-video" class="video-js vjs-default-skin vjs-16-9"
                           data-setup="{}" preload="auto">
                        <p class="vjs-no-js">
                            To view this video please enable JavaScript.
                        </p>
                    </video>

                    <!-- Overlay annotation panel removed - using below-panel version instead -->

                    <!-- Custom control bar matching reference design -->
                    <div class="custom-control-bar">
                        <button class="skip-btn skip-back" ng-click="$ctrl.jumpBackward()" title="Skip back 10 seconds">
                            <span class="skip-icon">-10s</span>
                        </button>

                        <button class="play-btn" ng-click="$ctrl.togglePlayback()" title="Play/Pause">
                            <i class="fas" ng-class="{'fa-play': !$ctrl.isPlaying, 'fa-pause': $ctrl.isPlaying}"></i>
                        </button>

                        <button class="skip-btn skip-forward" ng-click="$ctrl.jumpForward()" title="Skip forward 10 seconds">
                            <span class="skip-icon">+10s</span>
                        </button>

                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress-filled" ng-style="{'width': $ctrl.progressPercent + '%'}"></div>
                                <!-- Annotation tick marks -->
                                <div class="annotation-tick"
                                     ng-repeat="annotation in $ctrl.getCurrentVideoAnnotations() track by annotation.id"
                                     ng-style="{'left': $ctrl.getAnnotationPosition(annotation) + '%'}"
                                     ng-click="$ctrl.jumpToAnnotation(annotation)"
                                     title="{{annotation.text | limitTo:30}}{{annotation.text.length > 30 ? '...' : ''}}">
                                </div>
                            </div>
                        </div>

                        <div class="time-display">
                            <span class="current-time">{{$ctrl.formatTime($ctrl.currentTime)}}</span>
                        </div>

                        <div class="speed-display">
                            <span>{{$ctrl.playbackSpeed | number:1}}x</span>
                        </div>

                        <button class="fullscreen-btn" title="Fullscreen">
                            <i class="fas fa-expand"></i>
                        </button>
                    </div>
                </div>

                <!-- Permanent Annotation Panel - BELOW Video Player Window -->
                <div class="annotation-panel-below">
                    <!-- New Annotation Input -->
                    <div class="new-annotation-line">
                        <span class="annotation-timestamp">[{{$ctrl.formatTime($ctrl.annotationTimestamp)}}]</span>
                        <input type="text" ng-model="$ctrl.annotationText"
                               placeholder="Type annotation here..."
                               class="annotation-input" />
                    </div>

                    <!-- Existing Annotations List -->
                    <div class="existing-annotations">
                        <div class="annotation-line"
                             ng-repeat="annotation in $ctrl.getCurrentVideoAnnotations() track by annotation.id"
                             ng-click="$ctrl.jumpToAnnotation(annotation)"
                             title="Click to jump to {{$ctrl.formatTime(annotation.videoTime)}}">
                            <span class="annotation-timestamp">[{{$ctrl.formatTime(annotation.videoTime)}}]</span>
                            <span class="annotation-text">{{annotation.text}}</span>
                            <button class="btn-icon" ng-click="$ctrl.editAnnotation(annotation); $event.stopPropagation()" title="Edit">
                                <i class="fas fa-pen"></i>
                            </button>
                            <button class="btn-icon" ng-click="$ctrl.deleteAnnotation(annotation); $event.stopPropagation()" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Save/Cancel at Bottom -->
                    <div class="annotation-controls-bottom">
                        <button class="btn btn-primary" ng-click="$ctrl.saveAnnotation()">Save (⌘+Enter / Ctrl+Enter)</button>
                        <button class="btn btn-secondary" ng-click="$ctrl.cancelAnnotation()">Cancel</button>
                    </div>
                </div>

                <!-- Patient Navigation Modal -->
                <div class="navigation-modal" ng-show="$ctrl.showNavigationModal">
                    <div class="modal-overlay" ng-click="$ctrl.closeNavigationModal()"></div>
                    <div class="modal-content">
                        <h3>Patient Navigation</h3>
                        <div class="navigation-actions">
                            <button class="btn btn-primary" ng-click="$ctrl.restartCurrentCase()">
                                <i class="fas fa-redo"></i> Restart Current
                            </button>
                            <button class="btn btn-warning" ng-click="$ctrl.undoLastClassification()">
                                <i class="fas fa-undo"></i> Undo Last
                            </button>
                            <button class="btn btn-secondary" ng-click="$ctrl.jumpToPrevious()">
                                <i class="fas fa-arrow-left"></i> Previous Case
                            </button>
                            <button class="btn btn-danger" ng-click="$ctrl.exitSlideshow()">
                                <i class="fas fa-times"></i> Exit Slideshow
                            </button>
                        </div>

                        <div class="case-history">
                            <h4>Session History</h4>
                            <div class="case-list">
                                <div class="case-item"
                                     ng-repeat="case in $ctrl.sortedCases track by case.caseId"
                                     ng-class="{'current': $index === $ctrl.currentCaseIndex, 'classified': case.classification}">
                                    <span class="case-number">{{$index + 1}}</span>
                                    <span class="patient-id">{{case.patientName}}</span>
                                    <span class="shift">{{case.shiftMagnitude | number:2}}cm</span>
                                    <span class="classification-status">
                                        <span ng-if="case.classification === 'Acceptable'" class="text-success">✓ Acceptable</span>
                                        <span ng-if="case.classification === 'Full Review'" class="text-warning">⚠ Full Review</span>
                                        <span ng-if="!case.classification" class="text-muted">Pending</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div class="modal-actions">
                            <button class="btn btn-secondary" ng-click="$ctrl.closeNavigationModal()">
                                <i class="fas fa-times"></i> Close
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Keyboard Help Tray -->
                <div class="keyboard-help-tray">
                    <button class="help-toggle-bar" ng-click="$ctrl.showKeyboardHelp = !$ctrl.showKeyboardHelp" title="Show/Hide Keyboard Shortcuts">
                        <i class="fas fa-info-circle"></i> Keyboard Shortcuts
                    </button>

                    <div class="keyboard-help-dropdown" ng-show="$ctrl.showKeyboardHelp">
                        <div class="shortcuts-grid">
                            <div class="shortcut-group">
                                <span class="group-title">Playback:</span>
                                <div class="shortcut"><kbd>Space</kbd> Pause/Resume</div>
                                <div class="shortcut"><kbd>→</kbd> Speed Up</div>
                                <div class="shortcut"><kbd>←</kbd> Slow Down</div>
                                <div class="shortcut"><kbd>←←←</kbd> Restart</div>
                            </div>
                            <div class="shortcut-group">
                                <span class="group-title">Classification:</span>
                                <div class="shortcut"><kbd>↑</kbd> Acceptable</div>
                                <div class="shortcut"><kbd>↓</kbd> Full Review</div>
                            </div>
                            <div class="shortcut-group">
                                <span class="group-title">Other:</span>
                                <div class="shortcut"><kbd>A-Z</kbd> Annotate</div>
                                <div class="shortcut"><kbd>Esc</kbd> Navigation</div>
                            </div>
                        </div>
                    </div>
                </div>
                </div> <!-- End slideshow-viewer -->

            </div> <!-- End slideshow-viewer-wrapper -->
        `,
        bindings: {
            cases: '<',
            onClassification: '&',
            onAnnotation: '&',
            onExit: '&',
            onTaskCreationChange: '&'
        },
        controller: ['$scope', '$timeout', function($scope, $timeout) {
            var vm = this;

            vm.currentCaseIndex = 0;
            vm.player = null;
            vm.hasStarted = false; // Track if slideshow has been started by user
            vm.isPlaying = false;
            vm.playbackSpeed = 1.0;
            vm.showAnnotation = false;
            vm.showNavigationModal = false;
            vm.annotationText = '';
            vm.annotations = [];
            vm.countdownTimer = null; // Reference to countdown timer component
            vm.videoAnnotations = {}; // Store annotations per video
            vm.currentTime = 0;
            vm.duration = 0;
            vm.progressPercent = 0;
            vm.editingAnnotation = null;
            vm.showKeyboardHelp = false;
            vm.annotationTimestamp = 0; // Store the timestamp when annotation mode starts
            vm.alphanumericKeyPressed = false; // Track if alphanumeric key was pressed since last pause
            vm.annotationMode = false; // Track if currently in annotation mode
            vm.confirmationMode = false; // Track if currently in classification confirmation mode
            vm.pendingClassification = null; // Store the pending classification ('Acceptable' or 'Full Review')
            vm.countdownActive = false; // Track if countdown timer is currently active
            vm.pendingVideoCase = null; // Store the case to load after countdown
            vm.showCompletionSummary = false; // Track if showing completion summary
            vm.completionData = null; // Store completion data
            vm.sessionStartTime = Date.now(); // Track session start time
            vm.showApprovalDialog = false; // Track if showing approval dialog
            vm.password = ''; // Store password input
            vm.approvedCases = []; // Store cases to be approved
            vm.showBottomButton = false; // Show return button at bottom of sidebar
            vm.showCreateTaskButton = false; // Show Create Task button for FR cases
            vm.isMiraBotVideo = false; // Flag for MIRA-bot video mode
            vm.showFRTasksCompleted = false; // Show FR tasks completion screen
            vm.frTasksCreatedCount = 0; // Number of FR tasks created
            vm.hasApprovedCases = false; // Track if approval has been done
            vm.isInFRTaskMode = false; // Track if we're reviewing FR tasks

            // Patient tasks data for sidebar
            vm.patientTasks = [];

            vm.$onInit = function() {
                console.log('=== SlideshowViewer $onInit called ===');
                console.log('Cases available:', vm.cases);

                // Set up keyboard handlers and load annotations even if cases aren't ready yet
                setupKeyboardHandlers();
                loadPersistedAnnotations(); // Load saved annotations

                if (!vm.cases || vm.cases.length === 0) {
                    console.log('No cases available yet, will wait for data to load...');
                    return;
                }

                initializeCases();
            };

            // Handle changes to input bindings (e.g., when cases are loaded)
            vm.$onChanges = function(changes) {
                console.log('=== SlideshowViewer $onChanges called ===', changes);

                if (changes.cases && changes.cases.currentValue && changes.cases.currentValue.length > 0) {
                    console.log('Cases updated:', changes.cases.currentValue.length, 'cases');

                    // Initialize cases if not already done
                    if (!vm.sortedCases || vm.sortedCases.length === 0) {
                        vm.cases = changes.cases.currentValue;
                        initializeCases();
                    }
                }
            };

            function initializeCases() {
                if (!vm.cases || vm.cases.length === 0) {
                    console.error('No cases available for slideshow');
                    return;
                }

                // Sort cases by shift magnitude (highest first)
                vm.sortedCases = vm.cases.sort(function(a, b) {
                    return b.shiftMagnitude - a.shiftMagnitude;
                });

                console.log('Slideshow component initializing with', vm.sortedCases.length, 'cases...');
                console.log('Waiting for user to press play button before starting...');

                // Don't initialize video or start anything until play button is clicked
                initializePatientTasks(); // Initialize patient tasks for sidebar
            }

            vm.$onDestroy = function() {
                if (vm.player) {
                    vm.player.dispose();
                }
                // Remove event listeners when component is destroyed
                if (vm.handleKeyDown) {
                    document.removeEventListener('keydown', vm.handleKeyDown, false);
                }
                if (vm.handleKeyUp) {
                    document.removeEventListener('keyup', vm.handleKeyUp, false);
                }
            };

            vm.startSlideshow = function() {
                console.log('=== Starting slideshow - Play button clicked ===');
                vm.hasStarted = true;

                // Use $timeout to ensure Angular has updated the DOM and made elements visible
                $timeout(function() {
                    // DOM should be updated now, elements should be visible
                    console.log('DOM updated, checking for video element...');

                    // Angular is already in a digest cycle from the $timeout, so we don't need to force another one
                    console.log('Preparing to initialize video player...');

                    // Additional timeout to ensure the video element is fully rendered
                    $timeout(function() {
                        console.log('Initializing video player...');
                        initializeVideoPlayer();

                        // Give the player time to initialize before loading the case
                        $timeout(function() {
                            if (vm.player) {
                                console.log('Player ready, loading first case...');
                                loadCurrentCase();
                            } else {
                                console.error('Player failed to initialize, retrying...');
                                // Retry initialization
                                initializeVideoPlayer();
                                $timeout(function() {
                                    loadCurrentCase();
                                }, 500);
                            }
                        }, 300);
                    }, 200);
                }, 100);
            };

            vm.getCurrentCase = function() {
                return vm.sortedCases && vm.sortedCases[vm.currentCaseIndex];
            };

            vm.getPatientInitials = function() {
                var currentCase = vm.getCurrentCase();
                if (!currentCase || !currentCase.patientName) return '';

                var names = currentCase.patientName.split(' ');
                if (names.length === 0) return '';

                var initials = names[0].charAt(0);
                if (names.length > 1) {
                    initials += names[names.length - 1].charAt(0);
                }
                return initials.toUpperCase();
            };

            vm.formatTime = function(seconds) {
                if (!seconds || isNaN(seconds)) return '0:00';
                var mins = Math.floor(seconds / 60);
                var secs = Math.floor(seconds % 60);
                return mins + ':' + (secs < 10 ? '0' : '') + secs;
            };

            vm.getCurrentVideoAnnotations = function() {
                var currentCase = vm.getCurrentCase();
                if (!currentCase) {
                    console.log('No current case for annotations');
                    return [];
                }

                var videoKey = currentCase.caseId + '_' + currentCase.videoPath;
                var annotations = vm.videoAnnotations[videoKey] || [];

                console.log('Getting annotations for video:', videoKey, 'found:', annotations.length);

                // Sort by video timestamp
                return annotations.sort(function(a, b) {
                    return a.videoTime - b.videoTime;
                });
            };

            vm.truncateText = function(text, maxLength) {
                if (!text) return '';
                if (text.length <= maxLength) return text;

                // Find the last space before maxLength
                var truncated = text.substring(0, maxLength);
                var lastSpaceIndex = truncated.lastIndexOf(' ');

                // If we found a space and it's not too close to the beginning
                if (lastSpaceIndex > maxLength * 0.6) {
                    return truncated.substring(0, lastSpaceIndex) + '...';
                }

                // If no good space found, truncate at maxLength
                return truncated + '...';
            };

            vm.isCurrentTimeAnnotation = function(annotation) {
                return Math.abs(annotation.videoTime - vm.currentTime) < 1; // Within 1 second
            };

            vm.jumpToAnnotation = function(annotation) {
                if (!vm.player) return;
                console.log('Jumping to annotation at time:', annotation.videoTime);
                vm.player.currentTime(annotation.videoTime);
                // Removed jump feedback - no visual popup needed
            };

            vm.editAnnotation = function(annotation) {
                console.log('Editing annotation:', annotation.id);
                vm.editingAnnotation = annotation;
                vm.annotationText = annotation.text;
                vm.annotationTimestamp = annotation.videoTime; // Set the timestamp for editing
                vm.player.currentTime(annotation.videoTime);

                // Set annotation mode and show panel
                vm.annotationMode = true;
                showAnnotationPanel();

                // Focus input field
                setTimeout(function() {
                    var input = document.querySelector('.annotation-input');
                    if (input) {
                        input.focus();
                        input.select(); // Select all text for easy editing
                    }
                }, 100);
            };

            vm.deleteAnnotation = function(annotation) {
                if (!confirm('Delete this annotation?')) return;

                var currentCase = vm.getCurrentCase();
                if (!currentCase) return;

                var videoKey = currentCase.caseId + '_' + currentCase.videoPath;
                var annotations = vm.videoAnnotations[videoKey] || [];

                var index = annotations.findIndex(function(a) { return a.id === annotation.id; });
                if (index !== -1) {
                    annotations.splice(index, 1);
                    console.log('Deleted annotation:', annotation.id);

                    // Persist changes to localStorage
                    savePersistedAnnotations();
                }
            };

            vm.getAnnotationPosition = function(annotation) {
                if (!vm.duration || vm.duration === 0) return 0;
                return (annotation.videoTime / vm.duration) * 100;
            };

            function loadPersistedAnnotations() {
                try {
                    var stored = localStorage.getItem('mira_annotations');
                    if (stored) {
                        vm.videoAnnotations = JSON.parse(stored);
                        console.log('Loaded persisted annotations:', Object.keys(vm.videoAnnotations).length, 'videos');
                    } else {
                        console.log('No persisted annotations found');
                        vm.videoAnnotations = {};
                    }
                } catch (error) {
                    console.error('Error loading persisted annotations:', error);
                    vm.videoAnnotations = {};
                }
            }

            function savePersistedAnnotations() {
                try {
                    localStorage.setItem('mira_annotations', JSON.stringify(vm.videoAnnotations));
                    console.log('Saved annotations to localStorage');
                } catch (error) {
                    console.error('Error saving annotations to localStorage:', error);
                }
            }

            function initializeVideoPlayer() {
                console.log('=== Initializing Video Player ===');

                // Try multiple selectors to find the video element
                var videoElement = document.getElementById('slideshow-video');
                if (!videoElement) {
                    videoElement = document.querySelector('video#slideshow-video');
                }
                if (!videoElement) {
                    videoElement = document.querySelector('.slideshow-viewer video');
                }

                console.log('Video element found:', videoElement);
                console.log('Video element display style:', videoElement ? getComputedStyle(videoElement).display : 'N/A');
                console.log('Video element parent visible:', videoElement ? videoElement.offsetParent !== null : 'N/A');

                if (!videoElement) {
                    console.error('Video element not found! Available video elements:', document.querySelectorAll('video'));
                    console.error('All elements with slideshow in ID:', document.querySelectorAll('[id*="slideshow"]'));
                    return;
                }

                console.log('Creating Video.js player...');
                vm.player = videojs(videoElement, {
                    controls: true,
                    autoplay: false,
                    loop: false, // Changed to false - we'll handle loop manually
                    playbackRates: [0.5, 1, 1.5, 2, 3, 4],
                    responsive: false, // Fixed size, not responsive
                    fluid: false, // Not fluid - fixed dimensions
                    width: 960,  // Fixed width
                    height: 540, // Fixed height (16:9 ratio)
                    preload: 'metadata',
                    errorDisplay: false,
                    muted: true,
                    controlBar: {
                        volumePanel: false,
                        muteToggle: false
                    }
                });

                // Add seek buttons plugin (temporarily disabled due to constructor error)
                vm.player.ready(function() {
                    console.log('Video.js player ready, seek buttons plugin disabled for now');

                    // TODO: Fix seek buttons plugin constructor error
                    // vm.player.seekButtons({
                    //     forward: 10,
                    //     back: 10
                    // });
                    // console.log('Seek buttons plugin initialized');
                });

                vm.player.on('play', function() {
                    vm.isPlaying = true;
                    $scope.$apply();
                });

                vm.player.on('pause', function() {
                    vm.isPlaying = false;
                    $scope.$apply();
                });

                vm.player.on('loadedmetadata', function() {
                    vm.duration = vm.player.duration();
                    $scope.$apply();
                });

                vm.player.on('timeupdate', function() {
                    vm.currentTime = vm.player.currentTime();
                    vm.progressPercent = vm.duration ? (vm.currentTime / vm.duration) * 100 : 0;
                    $scope.$apply();
                });

                // Handle video ended - auto-classify as Full Review
                vm.player.on('ended', function() {
                    console.log('Video ended without user decision - auto-classifying as Full Review');

                    // Show notification that it will be classified as Full Review
                    showAutoClassificationNotification();

                    // Wait 2 seconds for user intervention
                    vm.autoClassificationTimer = $timeout(function() {
                        if (!vm.confirmationMode) { // Only auto-classify if user hasn't made a decision
                            console.log('No user intervention - proceeding with Full Review classification');
                            autoClassifyAsFullReview();
                        }
                    }, 2000);
                });
            }


            // Countdown timer methods
            vm.onCountdownComplete = function() {
                console.log('Countdown complete - starting video playback');
                vm.countdownActive = false;
                // Small delay to ensure countdown is hidden before starting video
                $timeout(function() {
                    startVideoPlayback();
                }, 100);
            };

            vm.onCountdownSkip = function() {
                console.log('Countdown skipped - starting video playback immediately');
                vm.countdownActive = false;
                // Small delay to ensure countdown is hidden before starting video
                $timeout(function() {
                    startVideoPlayback();
                }, 100);
            };


            /**
             * Unified function to orchestrate the complete video startup sequence
             * This function handles: player initialization, video loading, countdown timer, and auto-play
             * @param {Object} currentCase - The case object containing video path and patient info
             */
            function startVideoSequence(currentCase) {
                console.log('=== Starting Video Sequence for:', currentCase.patientId, '===');

                // Step 1: Ensure player is initialized
                if (!vm.player) {
                    console.log('Step 1: Initializing video player...');
                    initializeVideoPlayer();

                    // Wait for player to be ready
                    $timeout(function() {
                        if (vm.player) {
                            console.log('Player initialized, proceeding to load video');
                            loadVideoAndStartCountdown(currentCase);
                        } else {
                            console.error('Failed to initialize video player');
                        }
                    }, 500);
                } else {
                    console.log('Step 1: Player already initialized, proceeding to load video');
                    loadVideoAndStartCountdown(currentCase);
                }
            }

            /**
             * Load video and start countdown timer
             * @param {Object} currentCase - The case object containing video path and patient info
             */
            function loadVideoAndStartCountdown(currentCase) {
                console.log('Step 2: Starting countdown first, video will load after...');

                // Mark countdown as active immediately
                vm.countdownActive = true;
                console.log('Setting countdownActive to true, delaying video load');

                // Store the current case for later video loading
                vm.pendingVideoCase = currentCase;

                // Start countdown WITHOUT loading video
                // Video will be loaded only after countdown completes or is skipped
                startCountdownTimer(currentCase);
            }

            /**
             * Start the countdown timer for the current patient
             * @param {Object} currentCase - The case object containing patient info
             */
            function startCountdownTimer(currentCase) {
                console.log('Step 4: Starting countdown timer for', currentCase.patientName);
                console.log('countdownActive is already:', vm.countdownActive);

                // Try to start countdown with retry mechanism
                tryStartCountdown(0, currentCase);
            }

            /**
             * Skip the countdown and start video immediately
             */
            function skipCountdown() {
                console.log('🔴 COUNTDOWN FIX: Manually skipping countdown from keyboard - countdownActive=', vm.countdownActive);

                // Find and trigger skip on countdown component
                var countdownElement = document.querySelector('countdown-timer');
                if (countdownElement) {
                    var scope = angular.element(countdownElement).isolateScope();
                    if (scope && scope.$ctrl && scope.$ctrl.skip) {
                        scope.$ctrl.skip();
                        // The component will call onCountdownSkip through its binding
                        return; // Don't call it again
                    }
                }

                // Only use fallback if component not found
                console.log('Countdown component not found, using fallback');
                vm.onCountdownSkip();
            }

            function tryStartCountdown(attempt, currentCase) {
                console.log('Attempt', attempt + 1, 'to start countdown timer');

                // Try a different approach - dispatch a custom event
                var countdownElement = document.querySelector('countdown-timer');
                console.log('Countdown element found:', countdownElement);

                if (countdownElement) {
                    console.log('Dispatching start-countdown event...');
                    var event = new CustomEvent('start-countdown', {
                        detail: { patientName: currentCase.patientName }
                    });
                    countdownElement.dispatchEvent(event);

                    // Also try the scope approach as backup
                    var scope = angular.element(countdownElement).isolateScope();
                    console.log('Countdown isolated scope found:', scope);

                    if (scope) {
                        console.log('Countdown controller found:', scope && scope.$ctrl);
                        console.log('Countdown controller methods:', scope && scope.$ctrl ? Object.keys(scope.$ctrl) : 'No controller');
                        console.log('Countdown start method found:', scope && scope.$ctrl && scope.$ctrl.start);

                        if (scope && scope.$ctrl && scope.$ctrl.start) {
                            console.log('Countdown timer started successfully via scope');
                            scope.$ctrl.start();
                            return; // Success!
                        }
                    }

                    console.error('Countdown timer controller not available on attempt', attempt + 1);

                    // Retry up to 3 times with increasing delays
                    if (attempt < 2) {
                        console.log('Retrying in', (attempt + 1) * 500, 'ms...');
                        $timeout(function() {
                            tryStartCountdown(attempt + 1, currentCase);
                        }, (attempt + 1) * 500);
                    } else {
                        console.error('Failed to start countdown timer after 3 attempts');
                    }
                } else {
                    console.error('Countdown timer element not found on attempt', attempt + 1);

                    // Retry up to 3 times with increasing delays
                    if (attempt < 2) {
                        console.log('Retrying in', (attempt + 1) * 500, 'ms...');
                        $timeout(function() {
                            tryStartCountdown(attempt + 1, currentCase);
                        }, (attempt + 1) * 500);
                    } else {
                        console.error('Failed to find countdown timer element after 3 attempts');
                        console.log('Available elements:', document.querySelectorAll('*'));
                    }
                }
            }

            /**
             * Start video playback (called by countdown timer callbacks)
             */
            function startVideoPlayback() {
                console.log('Step 5: Loading and starting video playback...');

                if (!vm.player) {
                    console.error('Cannot start playback - player not initialized');
                    return;
                }

                if (!vm.pendingVideoCase) {
                    console.error('No pending video case to load');
                    return;
                }

                // Track session start time on first video
                if (!vm.sessionStartTime && vm.currentCaseIndex === 0) {
                    vm.sessionStartTime = new Date();
                    console.log('Session started at:', vm.sessionStartTime);
                }

                // NOW load the video source (after countdown is done)
                console.log('Loading video source for:', vm.pendingVideoCase.patientId);
                vm.player.src({
                    src: vm.pendingVideoCase.videoPath,
                    type: 'video/mp4'
                });

                // Clear the pending case
                var currentCase = vm.pendingVideoCase;
                vm.pendingVideoCase = null;

                // Use Video.js ready event to ensure player is fully ready
                vm.player.ready(function() {
                    console.log('Video loaded and ready, starting playback');
                    vm.player.play();
                    vm.isPlaying = true;
                    console.log('=== Video playback started successfully ===');
                });
            }

            function loadCurrentCase() {
                var currentCase = vm.getCurrentCase();
                if (!currentCase) {
                    console.error('No current case available');
                    return;
                }

                console.log('Loading case:', currentCase.patientId, 'with video:', currentCase.videoPath);

                // Clear any existing auto-classification timer
                if (vm.autoClassificationTimer) {
                    $timeout.cancel(vm.autoClassificationTimer);
                    vm.autoClassificationTimer = null;
                }

                // Use the unified video sequence function
                startVideoSequence(currentCase);
            }

            function showAutoClassificationNotification() {
                var container = document.querySelector('.video-container');
                if (!container) return;

                // Remove any existing notification
                var existingNotification = container.querySelector('.auto-classification-notification');
                if (existingNotification) {
                    existingNotification.remove();
                }

                var notification = document.createElement('div');
                notification.className = 'auto-classification-notification';
                notification.innerHTML =
                    '<div class="notification-content">' +
                        '<div class="notification-text">No decision made - will classify as <strong>Full Review</strong> in 2 seconds...</div>' +
                        '<div class="notification-hint">Press <strong>Up Arrow</strong> for Acceptable or <strong>Space</strong> to continue reviewing</div>' +
                    '</div>';

                container.appendChild(notification);

                // Remove notification after 2 seconds
                $timeout(function() {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 2000);
            }

            function autoClassifyAsFullReview() {
                var currentCase = vm.getCurrentCase();
                if (!currentCase) return;

                console.log('Auto-classifying case as Full Review:', currentCase.patientId);

                // Mark as Full Review
                currentCase.classification = 'Full Review';
                currentCase.autoClassified = true;

                // Call the parent's classification handler if available
                if (vm.onClassification) {
                    vm.onClassification({
                        case: currentCase,
                        classification: 'Full Review',
                        index: vm.currentCaseIndex
                    });
                }

                // Move to next case
                moveToNextCase();
            }

            function moveToNextCase() {
                console.log('Moving to next case...');

                // Check if there are more cases
                if (vm.currentCaseIndex < vm.sortedCases.length - 1) {
                    vm.currentCaseIndex++;
                    loadCurrentCase(); // This will trigger the countdown for the next patient
                } else {
                    console.log('All cases reviewed - exiting slideshow');
                    exitSlideshow();
                }
            }

            function exitSlideshow() {
                console.log('Showing completion summary...');

                // Reset countdown flag
                vm.countdownActive = false;

                // Clean up any timers
                if (vm.autoClassificationTimer) {
                    $timeout.cancel(vm.autoClassificationTimer);
                    vm.autoClassificationTimer = null;
                }

                // Stop the video
                if (vm.player) {
                    vm.player.pause();
                }

                // Calculate completion statistics
                var completedCases = vm.sortedCases.filter(function(c) { return c.classification; });
                var acceptableCount = completedCases.filter(function(c) { return c.classification === 'Acceptable'; }).length;
                var fullReviewCount = completedCases.filter(function(c) { return c.classification === 'Full Review'; }).length;

                // Calculate total review time
                var totalTime = 0;
                if (vm.sessionStartTime) {
                    totalTime = (Date.now() - vm.sessionStartTime) / 1000;
                }

                // Show completion overlay
                vm.showCompletionSummary = true;
                vm.completionData = {
                    completedCount: completedCases.length,
                    totalCount: vm.sortedCases.length,
                    acceptableCount: acceptableCount,
                    fullReviewCount: fullReviewCount,
                    completionRate: (completedCases.length / vm.sortedCases.length) * 100,
                    totalTime: totalTime
                };

                console.log('Completion data:', vm.completionData);
            }

            vm.hasAcceptableCases = function() {
                return vm.sortedCases.some(function(c) {
                    return c.classification === 'Acceptable';
                });
            };

            vm.hasFullReviewCases = function() {
                return vm.sortedCases.some(function(c) {
                    return c.classification === 'Full Review';
                });
            };

            vm.getAcceptableCases = function() {
                return vm.sortedCases.filter(function(c) {
                    return c.classification === 'Acceptable';
                });
            };

            vm.approveAcceptableSessions = function() {
                console.log('Opening approval dialog');
                vm.showApprovalDialog = true;
                vm.password = '';

                // Notify parent controller about task creation mode
                if (vm.onTaskCreationChange) {
                    vm.onTaskCreationChange({ isShowing: true });
                }

                // The auto-focus directive will handle focus
                // Just make sure Angular has time to render the dialog
                $scope.$applyAsync();
            };

            // Handle keydown in password field to prevent focus loss
            vm.handlePasswordKeydown = function(event) {
                // Prevent the event from bubbling up which might cause focus loss
                event.stopPropagation();

                // Keep focus on the input
                var passwordInput = document.getElementById('approval-password-input');
                if (passwordInput && document.activeElement !== passwordInput) {
                    console.log('Refocusing password input on keydown');
                    passwordInput.focus();
                }
            };

            vm.confirmApproval = function() {
                console.log('Processing approval');

                // Get password value directly from field if model not updated yet
                if (!vm.password) {
                    var passwordField = document.getElementById('approval-password-input');
                    if (passwordField) {
                        vm.password = passwordField.value;
                    }
                }

                // Simulate approval process
                if (vm.password) {
                    // Remove approved cases from list
                    vm.sortedCases = vm.sortedCases.filter(function(c) {
                        return c.classification !== 'Acceptable';
                    });

                    // Update current case index if needed
                    if (vm.currentCaseIndex >= vm.sortedCases.length && vm.sortedCases.length > 0) {
                        vm.currentCaseIndex = 0;
                    }

                    // Close approval dialog first
                    vm.showApprovalDialog = false;
                    vm.password = '';

                    // Notify parent controller about task creation mode
                    if (vm.onTaskCreationChange) {
                        vm.onTaskCreationChange({ isShowing: false });
                    }

                    // Show celebration screen again after approval completes (REQ-290.1)
                    vm.showCompletionSummary = true;

                    // Mark that approval has been done
                    vm.hasApprovedCases = true;

                    // Show bottom button in sidebar for creating tasks
                    vm.showBottomButton = true;

                    // Enable the Create Task button if there are FR cases remaining (REQ-290.3)
                    vm.showCreateTaskButton = vm.sortedCases.length > 0;

                    console.log('Approval complete - removed Acceptable cases');
                }
            };

            vm.cancelApproval = function() {
                console.log('Cancelling approval');
                vm.showApprovalDialog = false;
                vm.password = '';

                // Notify parent controller about task creation mode
                if (vm.onTaskCreationChange) {
                    vm.onTaskCreationChange({ isShowing: false });
                }
            };

            vm.returnToQueue = function() {
                console.log('Returning to queue from completion overlay');

                // Hide overlay
                vm.showCompletionSummary = false;

                // Navigate back to home
                window.location.href = '/#!/';
            };

            vm.restartDemo = function() {
                console.log('Restarting slideshow - resetting everything to initial state');

                // Reset slideshow state
                vm.hasStarted = false;  // This will show the play button overlay again
                vm.currentCaseIndex = 0;  // Reset to first case
                vm.isPlaying = false;
                vm.isPaused = false;
                vm.showCompletionSummary = false;
                vm.showFRTasksCompleted = false;
                vm.hasApprovedCases = false;
                vm.approvedCases = [];
                vm.isInFRTaskMode = false;

                // Clear any classifications from previous run
                if (vm.sortedCases) {
                    vm.sortedCases.forEach(function(c) {
                        delete c.classification;
                        delete c.classifiedAt;
                        delete c.reviewDuration;
                    });
                }

                // Re-sort cases by shift magnitude (highest first) to ensure proper order
                if (vm.cases) {
                    vm.sortedCases = vm.cases.sort(function(a, b) {
                        return b.shiftMagnitude - a.shiftMagnitude;
                    });
                    console.log('Cases re-sorted by shift magnitude, total:', vm.sortedCases.length);
                }

                // Dispose of existing video player if it exists
                if (vm.player) {
                    console.log('Disposing existing video player');

                    // Dispose the player (this removes the video element)
                    try {
                        vm.player.dispose();
                    } catch (e) {
                        console.error('Error disposing player:', e);
                    }
                    vm.player = null;

                    // Wait a bit then recreate the video element for next initialization
                    $timeout(function() {
                        var container = document.querySelector('.slideshow-viewer .video-container');
                        if (!container) {
                            console.error('Video container not found!');
                            return;
                        }

                        // Check if video element already exists (shouldn't but just in case)
                        var existingVideo = document.getElementById('slideshow-video');
                        if (existingVideo) {
                            existingVideo.remove();
                        }

                        console.log('Recreating video element for next session');
                        var newVideo = document.createElement('video');
                        newVideo.id = 'slideshow-video';
                        newVideo.className = 'video-js vjs-default-skin vjs-16-9';
                        newVideo.setAttribute('data-setup', '{}');
                        newVideo.setAttribute('preload', 'auto');
                        // Removed fixed width/height attributes
                        newVideo.innerHTML = '<p class="vjs-no-js">To view this video please enable JavaScript.</p>';
                        container.appendChild(newVideo);
                        console.log('Video element recreated successfully');
                    }, 100);
                }

                // Clear any existing annotations
                vm.annotations = [];
                vm.videoAnnotations = {};

                // Reset patient tasks to initial state (all Quick Review)
                initializePatientTasks();
                console.log('Patient tasks reset - all set to Quick Review status');

                // Reset any other session-related variables
                vm.sessionStartTime = null;
                vm.countdownActive = false;
                vm.pendingVideoCase = null;
                vm.countdownTimer = null;  // Reset countdown timer reference
                vm.autoClassificationTimer = null;  // Reset auto-classification timer

                console.log('Slideshow completely reset - play button should now be visible');
                console.log('Patient tasks available:', vm.patientTasks ? vm.patientTasks.length : 0);
                console.log('Cases available:', vm.sortedCases ? vm.sortedCases.length : 0);

                // Use $timeout to ensure Angular updates the view
                $timeout(function() {
                    console.log('Ready for new slideshow session');
                    // Verify the reset
                    if (vm.patientTasks && vm.patientTasks.length > 0) {
                        console.log('Patient tasks successfully reset, first task status:', vm.patientTasks[0].status);
                    }
                }, 100);
            };

            // Create Full Review Tasks - plays FR videos for each patient
            vm.createFullReviewTasks = function() {
                console.log('Starting Full Review task creation');

                // Close completion summary
                vm.showCompletionSummary = false;

                // Filter to only FR cases
                var frCases = vm.sortedCases.filter(function(c) {
                    return c.classification === 'Full Review';
                });

                if (frCases.length === 0) {
                    console.log('No Full Review cases to process');
                    return;
                }

                // Store FR cases for processing
                vm.frTasksToCreate = frCases;
                vm.currentFRTaskIndex = 0;
                vm.totalFRTasks = frCases.length;
                vm.isInFRTaskMode = true; // We're now in FR task mode

                // Notify parent controller about task creation mode
                if (vm.onTaskCreationChange) {
                    vm.onTaskCreationChange({ isShowing: true });
                }

                // Start playing FR task creation videos
                playNextFRTaskVideo();
            };

            // Play the next FR task creation video
            function playNextFRTaskVideo() {
                if (vm.currentFRTaskIndex >= vm.frTasksToCreate.length) {
                    // All FR videos complete - show final celebration
                    showFRTasksCompletedScreen();
                    return;
                }

                var currentCase = vm.frTasksToCreate[vm.currentFRTaskIndex];
                console.log('Playing FR task video for:', currentCase.patientName);

                // Set special video URL for FR task creation
                var frVideoUrl = '/videos/slideshow/create_FR_task.mp4'; // Generic FR task creation video

                if (vm.player) {
                    vm.player.src({
                        src: frVideoUrl,
                        type: 'video/mp4'
                    });

                    // Play the video
                    vm.player.ready(function() {
                        vm.player.play();

                        // When video ends, move to next FR case
                        vm.player.one('ended', function() {
                            vm.currentFRTaskIndex++;
                            $timeout(function() {
                                playNextFRTaskVideo();
                            }, 500); // Small delay between videos
                        });
                    });
                }
            }

            // Show final celebration screen after all FR tasks created
            function showFRTasksCompletedScreen() {
                console.log('All FR tasks created');

                // Show special completion screen
                vm.showFRTasksCompleted = true;
                vm.frTasksCreatedCount = vm.totalFRTasks;
                vm.isInFRTaskMode = false; // No longer in FR task mode

                // Notify parent controller that task creation mode is done
                if (vm.onTaskCreationChange) {
                    vm.onTaskCreationChange({ isShowing: false });
                }

                // Hide video player
                if (vm.player) {
                    vm.player.pause();
                }

                $scope.$apply();
            }

            // Launch MIRA-bot video demonstration (REQ-290.4, REQ-290.5)
            vm.launchMiraBot = function() {
                console.log('Launching MIRA-bot video demonstration');

                // Hide completion summary if showing
                vm.showCompletionSummary = false;

                // Reset video player for MIRA-bot video
                vm.isMiraBotVideo = true;
                vm.currentCaseIndex = -1; // Special index for MIRA-bot video

                // Create a special case entry for MIRA-bot video
                var miraBotCase = {
                    caseId: 'mira-bot-demo',
                    patientName: 'MIRA-Bot Demo',
                    patientId: 'MIRA-BOT',
                    treatmentSite: 'System Integration',
                    videoUrl: '/videos/mira-bot-demo.mp4', // Pre-recorded MIRA-bot video
                    shiftMagnitude: 0
                };

                // Load the MIRA-bot video using existing player
                if (vm.player) {
                    vm.player.src({
                        src: miraBotCase.videoUrl,
                        type: 'video/mp4'
                    });

                    // Play the video
                    vm.player.ready(function() {
                        vm.player.play();
                    });

                    console.log('Playing MIRA-bot demonstration video');
                } else {
                    console.error('Video player not initialized');
                }

                // Update UI to show MIRA-bot mode
                $scope.$apply();
            }

            function setupKeyboardHandlers() {
                console.log('Setting up keyboard handlers...');

                var leftArrowPressTime = 0;
                var leftArrowCount = 0;
                var leftArrowTimeout = null;
                var rightArrowPressTime = 0;
                var rightArrowCount = 0;
                var rightArrowTimeout = null;
                var doublePressTiming = 200; // 0.2 seconds in milliseconds

                // Named function for keydown handler
                function handleKeyDown(event) {
                    // Don't process keyboard events if slideshow hasn't started
                    if (!vm.hasStarted) {
                        console.log('Keyboard event ignored - slideshow not started yet');
                        return;
                    }

                    console.log('Keydown event:', event.key, event.code, 'annotationMode:', vm.annotationMode, 'countdownActive:', vm.countdownActive);

                    // If countdown is active, any key should skip it and start video
                    if (vm.countdownActive) {
                        console.log('🔴 COUNTDOWN FIX: Key pressed during countdown:', event.key, '- skipping countdown');
                        // Check if the countdown component already handled this
                        if (event.defaultPrevented) {
                            console.log('Countdown already handled this key event');
                            return;
                        }
                        event.preventDefault();
                        event.stopPropagation();
                        skipCountdown();
                        return; // Don't process any other key actions during countdown
                    }

                    // Handle annotation mode differently
                    if (vm.annotationMode) {
                        // Support both Cmd+Enter (Mac) and Ctrl+Enter (Windows)
                        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                            console.log('KEYBOARD: Ctrl+Enter detected, calling vm.saveAnnotation()');
                            vm.saveAnnotation();
                            event.preventDefault();
                        }
                        return; // Let other keys through in annotation mode
                    }

                    // Prevent default for most keys except when typing annotations
                    var isInputElement = event.target.tagName === 'TEXTAREA' ||
                                        event.target.tagName === 'INPUT' ||
                                        event.target.isContentEditable;
                    if (!isInputElement) {
                        event.preventDefault();
                    }

                    switch(event.key) {
                        case ' ':
                        case 'Space':
                            console.log('Space key pressed - current state:', vm.isPlaying, 'alphanumericKeyPressed:', vm.alphanumericKeyPressed);
                            if (vm.isPlaying) {
                                // Video is playing - pause it
                                console.log('Space: Pausing video');
                                togglePlayback();
                                vm.alphanumericKeyPressed = false; // Reset flag when pausing
                            } else {
                                // Video is paused - resume only if no alphanumeric key was pressed
                                if (!vm.alphanumericKeyPressed) {
                                    console.log('Space: Resuming playback (no alphanumeric key pressed)');
                                    togglePlayback();
                                } else {
                                    console.log('Space: Ignored (alphanumeric key was pressed)');
                                }
                            }
                            break;

                        case 'ArrowUp':
                            if (vm.confirmationMode) {
                                // In confirmation mode - check if this confirms or cancels
                                if (vm.pendingClassification === 'Acceptable') {
                                    console.log('Up arrow pressed - confirming Acceptable classification');
                                    confirmClassification();
                                } else {
                                    console.log('Up arrow pressed - cancelling Full Review classification');
                                    cancelClassification();
                                }
                            } else {
                                console.log('Up arrow pressed - initiating Acceptable classification');
                                initiateClassification('Acceptable');
                            }
                            break;

                        case 'ArrowDown':
                            if (vm.confirmationMode) {
                                // In confirmation mode - check if this confirms or cancels
                                if (vm.pendingClassification === 'Full Review') {
                                    console.log('Down arrow pressed - confirming Full Review classification');
                                    confirmClassification();
                                } else {
                                    console.log('Down arrow pressed - cancelling Acceptable classification');
                                    cancelClassification();
                                }
                            } else {
                                console.log('Down arrow pressed - initiating Full Review classification');
                                initiateClassification('Full Review');
                            }
                            break;

                        case 'ArrowRight':
                            console.log('Right arrow pressed');
                            handleRightArrow();
                            break;

                        case 'ArrowLeft':
                            console.log('Left arrow pressed');
                            handleLeftArrow();
                            break;

                        case 'Enter':
                            if (vm.confirmationMode) {
                                console.log('Enter pressed - confirming classification');
                                confirmClassification();
                            }
                            break;

                        case 'Escape':
                            console.log('Escape pressed - opening navigation');
                            openPatientNavigationDialog();
                            break;

                        default:
                            // Check if it's an alphanumeric key
                            if (isAlphanumericKey(event.key)) {
                                console.log('Alphanumeric key pressed:', event.key);
                                vm.alphanumericKeyPressed = true;

                                // Pause video if playing and start annotation mode
                                if (vm.isPlaying) {
                                    togglePlayback(); // Pause first
                                }
                                startAnnotationMode(event.key);
                                event.preventDefault(); // Prevent browser from processing the key
                            }
                            break;
                    }

                    // Trigger Angular digest cycle safely
                    try {
                        $scope.$apply();
                    } catch (e) {
                        // Ignore digest already in progress errors
                    }
                }

                // Helper function to check if a key is alphanumeric
                function isAlphanumericKey(key) {
                    if (!key || key.length !== 1) return false;
                    var charCode = key.charCodeAt(0);
                    return (charCode >= 48 && charCode <= 57) || // 0-9
                           (charCode >= 65 && charCode <= 90) || // A-Z
                           (charCode >= 97 && charCode <= 122);  // a-z
                }

                // Named function for keyup handler
                function handleKeyUp(event) {
                    if (event.key === 'ArrowLeft') {
                        // Reset left arrow tracking on release
                        clearTimeout(leftArrowTimeout);
                        leftArrowTimeout = setTimeout(function() {
                            leftArrowCount = 0;
                        }, 200);
                    } else if (event.key === 'ArrowRight') {
                        // Reset right arrow tracking on release
                        clearTimeout(rightArrowTimeout);
                        rightArrowTimeout = setTimeout(function() {
                            rightArrowCount = 0;
                        }, 200);
                    }
                }

                // Store references for cleanup
                vm.handleKeyDown = handleKeyDown;
                vm.handleKeyUp = handleKeyUp;

                // Add event listeners in BUBBLE phase (false), not capture phase
                // This allows countdown timer to intercept keys first
                document.addEventListener('keydown', handleKeyDown, false);
                document.addEventListener('keyup', handleKeyUp, false);

                console.log('Keyboard handlers attached');

                function handleLeftArrow() {
                    var now = Date.now();

                    // Check for double press within 0.1s
                    if (now - leftArrowPressTime < doublePressTiming) {
                        leftArrowCount++;
                    } else {
                        leftArrowCount = 1;
                        leftArrowPressTime = now;
                    }

                    if (leftArrowCount >= 2) {
                        // Double press: jump to beginning
                        console.log('Double left arrow - jumping to beginning');
                        jumpToBeginning();
                        leftArrowCount = 0;
                        return;
                    }

                    // Single press behavior
                    if (vm.isPlaying) {
                        // Slow down by 10%
                        adjustSpeed(-0.1);
                        showSpeedFeedback();
                    } else {
                        // Previous second when paused
                        previousSecond();
                    }
                }

                function handleRightArrow() {
                    var now = Date.now();

                    // Check for double press within 0.1s
                    if (now - rightArrowPressTime < doublePressTiming) {
                        rightArrowCount++;
                    } else {
                        rightArrowCount = 1;
                        rightArrowPressTime = now;
                    }

                    if (rightArrowCount >= 2) {
                        // Double press: jump to maximum speed
                        console.log('Double right arrow - jumping to maximum speed');
                        jumpToMaxSpeed();
                        rightArrowCount = 0;
                        return;
                    }

                    // Single press behavior
                    if (vm.isPlaying) {
                        // Speed up by 10%
                        adjustSpeed(0.1);
                        showSpeedFeedback();
                    } else {
                        // Next second when paused
                        nextSecond();
                    }
                }

                function startAnnotationMode(initialKey) {
                    console.log('Starting annotation mode with initial key:', initialKey);
                    vm.annotationMode = true;
                    if (vm.player && vm.isPlaying) {
                        vm.player.pause();
                    }

                    // Capture the current timestamp when annotation mode starts
                    vm.annotationTimestamp = vm.currentTime;
                    console.log('Captured annotation timestamp:', vm.annotationTimestamp);

                    // Set the initial key in the annotation text
                    if (initialKey) {
                        vm.annotationText = initialKey;
                    }

                    showAnnotationPanel();

                    // Focus the input field immediately and repeatedly to ensure it sticks
                    function focusInput() {
                        var input = document.querySelector('.annotation-input');
                        if (input) {
                            input.focus();
                            // Position cursor at end
                            input.setSelectionRange(input.value.length, input.value.length);
                            console.log('Focused annotation input with value:', input.value);
                            return true;
                        }
                        return false;
                    }

                    // Try focusing immediately
                    setTimeout(focusInput, 50);

                    // Try again to ensure focus sticks
                    setTimeout(focusInput, 150);

                    // One more time to be absolutely sure
                    setTimeout(focusInput, 300);
                }

            }

            function togglePlayback() {
                if (!vm.player) {
                    console.log('No player available for toggle');
                    return;
                }

                console.log('togglePlayback called - current vm.isPlaying:', vm.isPlaying);

                try {
                    if (vm.isPlaying) {
                        vm.player.pause();
                        vm.isPlaying = false;
                        console.log('Executed pause - state set to false');
                    } else {
                        vm.player.play();
                        vm.isPlaying = true;
                        console.log('Executed play - state set to true');
                    }

                    // Ensure Angular knows about the change
                    if (!$scope.$$phase) {
                        $scope.$apply();
                    }
                } catch (error) {
                    console.log('Error in togglePlayback:', error.message);
                }
            }

            function adjustSpeed(delta) {
                if (!vm.player) return;
                vm.playbackSpeed = Math.max(0.5, Math.min(4.0, vm.playbackSpeed + delta));
                // Round to 1 decimal place
                vm.playbackSpeed = Math.round(vm.playbackSpeed * 10) / 10;
                vm.player.playbackRate(vm.playbackSpeed);
                console.log('Speed:', vm.playbackSpeed);
            }

            function nextSecond() {
                if (!vm.player || vm.isPlaying) return;
                var currentTime = vm.player.currentTime();
                var newTime = currentTime + 1;
                vm.player.currentTime(newTime);
                console.log('Next second at:', newTime);
                // Removed showJumpFeedback - no visual feedback needed
            }

            function previousSecond() {
                if (!vm.player || vm.isPlaying) return;
                var currentTime = vm.player.currentTime();
                var newTime = Math.max(0, currentTime - 1);
                vm.player.currentTime(newTime);
                console.log('Previous second at:', newTime);
                // Removed showJumpFeedback - no visual feedback needed
            }

            function jumpToBeginning() {
                if (!vm.player) return;
                vm.player.currentTime(0);
                // Reset to normal speed when jumping to beginning
                vm.playbackSpeed = 1.0;
                vm.player.playbackRate(vm.playbackSpeed);
                console.log('Jumped to beginning and reset to normal speed');
                // Show speed change effect on the permanent indicator
                showSpeedFeedback();
            }

            function jumpToMaxSpeed() {
                if (!vm.player) return;
                vm.playbackSpeed = 4.0; // Maximum speed
                vm.player.playbackRate(vm.playbackSpeed);
                console.log('Jumped to maximum speed:', vm.playbackSpeed);
                showSpeedFeedback('⚡ Max Speed: ' + vm.playbackSpeed.toFixed(1) + 'x');
            }

            function reverseToStart() {
                if (!vm.player) return;
                vm.player.currentTime(0);
                console.log('Reversed to start');
                showSpeedFeedback('Reversed to start');
            }

            function showClassificationFeedback(classification) {
                var container = document.querySelector('.video-container');
                if (!container) return;

                var feedback = document.createElement('div');
                feedback.className = 'classification-feedback';
                feedback.innerHTML = '<div class="feedback-message ' +
                    (classification === 'Acceptable' ? 'acceptable' : 'full-review') + '">' +
                    '<i class="icon fas ' + (classification === 'Acceptable' ? 'fa-check' : 'fa-exclamation-triangle') + '"></i>' +
                    classification + '</div>';

                container.appendChild(feedback);

                setTimeout(function() {
                    if (feedback.parentNode) {
                        feedback.parentNode.removeChild(feedback);
                    }
                }, 1500);
            }

            function showSpeedFeedback() {
                // Instead of showing a popup, add a creative pulse effect to the permanent speed indicator
                var statusElement = document.querySelector('.status-indicator.playing');
                if (!statusElement) return;

                // Remove any existing animation class
                statusElement.classList.remove('speed-change-effect');

                // Force reflow to restart animation
                void statusElement.offsetWidth;

                // Add the animation class
                statusElement.classList.add('speed-change-effect');

                // Update speed display to show it changed
                $scope.$apply();

                // Remove animation class after it completes
                setTimeout(function() {
                    statusElement.classList.remove('speed-change-effect');
                }, 1500);
            }

            function showJumpFeedback(message) {
                var container = document.querySelector('.video-container');
                if (!container) return;

                var feedback = document.createElement('div');
                feedback.className = 'jump-feedback';
                feedback.textContent = message;
                feedback.style.cssText = `
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: rgba(0, 0, 0, 0.8);
                    color: white;
                    padding: 12px 20px;
                    border-radius: 6px;
                    z-index: 25;
                    font-size: 16px;
                    font-weight: bold;
                    border: 2px solid #4a9eff;
                `;

                container.appendChild(feedback);

                setTimeout(function() {
                    if (feedback.parentNode) {
                        feedback.parentNode.removeChild(feedback);
                    }
                }, 800);
            }

            function showAnnotationPanel() {
                vm.showAnnotation = true;
                $scope.$apply();
            }

            function hideAnnotationPanel() {
                vm.showAnnotation = false;
                $scope.$apply();
            }

            function openPatientNavigationDialog() {
                vm.showNavigationModal = true;
                $scope.$apply();
            }

            // Navigation modal methods
            vm.closeNavigationModal = function() {
                vm.showNavigationModal = false;
            };

            vm.openNavigationModal = function() {
                vm.showNavigationModal = true;
            };

            // Sidebar helper methods
            vm.getCompletedCount = function() {
                if (!vm.sortedCases) return 0;
                return vm.sortedCases.filter(function(c) {
                    return c.classification;
                }).length;
            };

            vm.restartCurrentCase = function() {
                if (vm.player) {
                    vm.player.currentTime(0);
                    vm.player.play();
                }
                vm.closeNavigationModal();
            };

            vm.undoLastClassification = function() {
                // Find the last classified case and remove its classification
                for (var i = vm.sortedCases.length - 1; i >= 0; i--) {
                    if (vm.sortedCases[i].classification) {
                        delete vm.sortedCases[i].classification;
                        delete vm.sortedCases[i].classifiedAt;
                        vm.currentCaseIndex = i;
                        loadCurrentCase();
                        break;
                    }
                }
                vm.closeNavigationModal();
            };

            vm.jumpToPrevious = function() {
                if (vm.currentCaseIndex > 0) {
                    vm.currentCaseIndex--;
                    loadCurrentCase();
                }
                vm.closeNavigationModal();
            };

            vm.exitSlideshow = function() {
                vm.onExit({
                    completedCases: vm.sortedCases.filter(function(c) { return c.classification; }),
                    totalCases: vm.sortedCases.length
                });
            };

            // Jump controls
            vm.jumpBackward = function() {
                if (!vm.player) return;
                var currentTime = vm.player.currentTime();
                var newTime = Math.max(0, currentTime - 10);
                vm.player.currentTime(newTime);
                console.log('Jumped backward 10s to:', newTime);
                // Removed jump feedback - no visual popup needed
            };

            vm.jumpForward = function() {
                if (!vm.player) return;
                var currentTime = vm.player.currentTime();
                var duration = vm.player.duration();
                var newTime = Math.min(duration || currentTime + 10, currentTime + 10);
                vm.player.currentTime(newTime);
                console.log('Jumped forward 10s to:', newTime);
                // Removed jump feedback - no visual popup needed
            };

            vm.togglePlayback = function() {
                togglePlayback();
            };

            // Annotation methods
            vm.saveAnnotation = function() {
                if (!vm.annotationText.trim()) return;

                var currentCase = vm.getCurrentCase();
                if (!currentCase) return;

                var videoKey = currentCase.caseId + '_' + currentCase.videoPath;

                if (vm.editingAnnotation) {
                    // Update existing annotation
                    vm.editingAnnotation.text = vm.annotationText;
                    vm.editingAnnotation.lastModified = new Date();
                    console.log('Updated annotation:', vm.editingAnnotation.id);

                    // Persist changes to localStorage
                    savePersistedAnnotations();
                } else {
                    // Create new annotation
                    var annotation = {
                        id: 'ann_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                        caseId: currentCase.caseId,
                        text: vm.annotationText,
                        timestamp: new Date(),
                        videoTime: vm.annotationTimestamp, // Use the captured timestamp, not current time
                        videoPath: currentCase.videoPath
                    };

                    // Initialize annotations array for this video if needed
                    if (!vm.videoAnnotations[videoKey]) {
                        vm.videoAnnotations[videoKey] = [];
                    }

                    vm.videoAnnotations[videoKey].push(annotation);
                    console.log('Saved new annotation at time:', annotation.videoTime);

                    // Persist annotations to localStorage
                    savePersistedAnnotations();

                    vm.onAnnotation({ case: currentCase, annotation: annotation });
                }

                // Reset form
                vm.annotationText = '';
                vm.editingAnnotation = null;
                vm.annotationTimestamp = 0;
                hideAnnotationPanel();

                // Reset annotation mode and flags
                vm.annotationMode = false;
                vm.alphanumericKeyPressed = false;

                console.log('SAVE ANNOTATION: Attempting to resume video playback...');
                console.log('SAVE ANNOTATION: vm.player:', vm.player);
                console.log('SAVE ANNOTATION: vm.isPlaying before resume:', vm.isPlaying);

                if (vm.player) {
                    console.log('SAVE ANNOTATION: Calling vm.player.play()');
                    vm.player.play();
                    console.log('SAVE ANNOTATION: vm.isPlaying after resume:', vm.isPlaying);
                } else {
                    console.error('SAVE ANNOTATION: vm.player is null - cannot resume playback');
                }
            };

            vm.cancelAnnotation = function() {
                vm.annotationText = '';
                vm.editingAnnotation = null;
                vm.annotationTimestamp = 0;
                hideAnnotationPanel();

                // Reset annotation mode and flags
                vm.annotationMode = false;
                vm.alphanumericKeyPressed = false;

                if (vm.player) {
                    vm.player.play();
                }
            };

            /**
             * Initiates a classification with confirmation dialog
             * @param {string} classification - 'Acceptable' or 'Full Review'
             */
            function initiateClassification(classification) {
                // Pause video if playing
                if (vm.isPlaying) {
                    togglePlayback();
                }

                // Set confirmation state
                vm.confirmationMode = true;
                vm.pendingClassification = classification;

                // Show confirmation dialog
                showClassificationConfirmation(classification);
            }

            /**
             * Shows the classification confirmation dialog with prominent text and subtle instructions
             * @param {string} classification - 'Acceptable' or 'Full Review'
             */
            function showClassificationConfirmation(classification) {
                var container = document.querySelector('.video-container');
                if (!container) return;

                // Remove any existing confirmation dialog
                var existingDialog = container.querySelector('.classification-confirmation');
                if (existingDialog) {
                    existingDialog.remove();
                }

                var dialog = document.createElement('div');
                dialog.className = 'classification-confirmation';

                var confirmKey = classification === 'Acceptable' ? 'up-arrow' : 'down-arrow';
                var cancelKey = classification === 'Acceptable' ? 'down-arrow' : 'up-arrow';

                dialog.innerHTML =
                    '<div class="confirmation-content">' +
                        '<div class="classification-text ' + (classification === 'Acceptable' ? 'acceptable' : 'full-review') + '">' +
                            '<i class="icon fas ' + (classification === 'Acceptable' ? 'fa-check' : 'fa-exclamation-triangle') + '"></i>' +
                            classification +
                        '</div>' +
                        '<div class="confirmation-instructions">' +
                            'Press ' + confirmKey + ' again or enter to confirm. Press ' + cancelKey + ' to cancel and resume playback.' +
                        '</div>' +
                    '</div>';

                container.appendChild(dialog);
            }

            /**
             * Confirms the pending classification and proceeds with the classification
             */
            function confirmClassification() {
                if (!vm.confirmationMode || !vm.pendingClassification) return;

                // Hide confirmation dialog
                hideClassificationConfirmation();

                // Reset confirmation state
                vm.confirmationMode = false;
                var classification = vm.pendingClassification;
                vm.pendingClassification = null;

                // Proceed with classification
                classifyCase(classification);
                showClassificationFeedback(classification);
            }

            /**
             * Cancels the pending classification and resumes playback
             */
            function cancelClassification() {
                if (!vm.confirmationMode) return;

                // Hide confirmation dialog
                hideClassificationConfirmation();

                // Reset confirmation state
                vm.confirmationMode = false;
                vm.pendingClassification = null;

                // Resume playback if paused
                if (!vm.isPlaying) {
                    togglePlayback();
                }
            }

            /**
             * Hides the classification confirmation dialog
             */
            function hideClassificationConfirmation() {
                var container = document.querySelector('.video-container');
                if (!container) return;

                var dialog = container.querySelector('.classification-confirmation');
                if (dialog) {
                    dialog.remove();
                }
            }

            function classifyCase(classification) {
                var currentCase = vm.getCurrentCase();
                if (!currentCase) return;

                // Cancel auto-classification timer if it's running
                if (vm.autoClassificationTimer) {
                    $timeout.cancel(vm.autoClassificationTimer);
                    vm.autoClassificationTimer = null;
                    console.log('Cancelled auto-classification timer due to manual decision');
                }

                currentCase.classification = classification;
                currentCase.classifiedAt = new Date();

                console.log('Classified:', currentCase.patientId, 'as', classification);

                vm.onClassification({
                    case: currentCase,
                    classification: classification,
                    index: vm.currentCaseIndex
                });

                // Move to next case using our unified function
                moveToNextCase();
            }

            /**
             * Initialize patient tasks data for the sidebar
             */
            function initializePatientTasks() {
                // Always reset all tasks to Quick Review status
                vm.patientTasks = [
                    {
                        id: 'PAT001',
                        taskName: 'Review Breast Session',
                        patientName: 'SHANNON FLEMING',
                        captureDate: 'Dec 16, 2022',
                        status: 'Quick Review',
                        statusLetter: 'QR',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT002',
                        taskName: 'Review Thoracic Session',
                        patientName: 'COREY GARDNER',
                        captureDate: 'Mar 11, 2025',
                        status: 'Quick Review',
                        statusLetter: 'QR',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT003',
                        taskName: 'Review OTV Session',
                        patientName: 'COREY GARDNER',
                        captureDate: 'Apr 4, 2025',
                        status: 'Quick Review',
                        statusLetter: 'QR',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT004',
                        taskName: 'Review Simulation Order',
                        patientName: 'FELIPE BOWEN',
                        captureDate: 'Apr 22, 2025',
                        status: 'Quick Review',
                        statusLetter: 'QR',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT005',
                        taskName: 'Review Account Session',
                        patientName: 'FELIPE BOWEN',
                        captureDate: 'Apr 22, 2025',
                        status: 'Quick Review',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    }
                ];
            }

            /**
             * Handle patient selection from sidebar
             * @param {Object} patient - Selected patient task
             */
            vm.selectPatient = function(patient) {
                console.log('Selected patient:', patient);

                // Find the corresponding case
                var caseIndex = vm.sortedCases.findIndex(function(caseItem) {
                    return caseItem.patientId === patient.id;
                });

                if (caseIndex !== -1) {
                    vm.currentCaseIndex = caseIndex;
                    loadCurrentCase();
                } else {
                    console.warn('No case found for patient:', patient.id);
                }
            };
        }]
    });

    console.log('Simple MIRA app defined');

    // Bootstrap the application manually after everything is loaded
    angular.element(document).ready(function() {
        console.log('Bootstrapping Angular app...');
        try {
            // Check if already bootstrapped
            if (document.querySelector('[ng-app]') || angular.element(document).injector()) {
                console.log('Angular app already bootstrapped, skipping...');
                return;
            }
            angular.bootstrap(document, ['mira']);
            console.log('Angular app bootstrapped successfully');
        } catch (error) {
            console.error('Error bootstrapping Angular:', error);
        }
    });

})();