/**
 * MIRA Slide Show Viewer Component
 * Implements REQ-3.5: Interactive Slide Show review for Quick Review cases
 *
 * Features:
 * - Video.js integration for video playback
 * - Comprehensive keyboard controls
 * - Case classification system
 * - Annotation support
 * - Patient navigation
 */

(function() {
    'use strict';

    angular.module('mira.slideshow')
        .component('slideshowViewer', {
            templateUrl: 'templates/slideshow-viewer.html',
            controller: SlideshowController,
            controllerAs: 'vm',
            bindings: {
                cases: '<',           // Array of Quick Review cases
                onClassification: '&', // Callback for case classification
                onAnnotation: '&',     // Callback for annotations
                onExit: '&'           // Callback for exit
            }
        });

    SlideshowController.$inject = ['$scope', '$element', '$timeout', '$log'];

    function SlideshowController($scope, $element, $timeout, $log) {
        var vm = this;

        // Component state
        vm.currentCaseIndex = 0;
        vm.hasStarted = false;  // Track if slideshow has been started
        vm.isPlaying = false;
        vm.isPaused = false;
        vm.playbackSpeed = 1.0;
        vm.annotationMode = false;
        vm.annotationText = '';
        vm.showNavigationDialog = false;
        vm.awaitingAnnotationKey = false;
        vm.lastSpacebarTime = 0;
        vm.lastLeftArrowTime = 0;
        vm.arrowKeyPressTimer = null;
        vm.arrowKeyAcceleration = 0;

        // Video.js player instance
        vm.player = null;

        // Classification options
        vm.CLASSIFICATION = {
            ACCEPTABLE: 'Acceptable',
            FULL_REVIEW: 'Full Review'
        };

        // Lifecycle hooks
        vm.$onInit = init;
        vm.$onDestroy = cleanup;

        // Public methods
        vm.getCurrentCase = getCurrentCase;
        vm.startSlideshow = startSlideshow;  // New method to start slideshow
        vm.classifyCase = classifyCase;
        vm.startAnnotation = startAnnotation;
        vm.saveAnnotation = saveAnnotation;
        vm.cancelAnnotation = cancelAnnotation;
        vm.togglePlayback = togglePlayback;
        vm.adjustSpeed = adjustSpeed;
        vm.navigateBySeconds = navigateBySeconds;
        vm.showPatientNavigation = showPatientNavigation;
        vm.hidePatientNavigation = hidePatientNavigation;
        vm.navigateToCase = navigateToCase;
        vm.undoLastClassification = undoLastClassification;
        vm.restartCurrentCase = restartCurrentCase;
        vm.exitSlideshow = exitSlideshow;
        vm.formatTimestamp = formatTimestamp;

        // Private methods
        function init() {
            if (!vm.cases || vm.cases.length === 0) {
                $log.warn('SlideshowViewer: No cases provided');
                return;
            }

            // Sort cases by complexity (shift magnitude) in descending order (REQ-320)
            vm.sortedCases = vm.cases.sort((a, b) => b.shiftMagnitude - a.shiftMagnitude);

            // Initialize keyboard event handlers
            setupKeyboardHandlers();

            // Initialize video player but don't start playback yet
            $timeout(() => {
                initializeVideoPlayer();
                // Don't load or play - wait for user to click start
            }, 100);
        }

        function cleanup() {
            if (vm.player) {
                vm.player.dispose();
                vm.player = null;
            }

            // Cancel any pending timers
            if (vm.arrowKeyPressTimer) {
                $timeout.cancel(vm.arrowKeyPressTimer);
            }

            // Remove keyboard event listeners
            angular.element(document).off('keydown.slideshow');
            angular.element(document).off('keyup.slideshow');
        }

        function startSlideshow() {
            vm.hasStarted = true;
            loadCurrentCase();
            vm.togglePlayback();  // Start playback
            $log.info('SlideshowViewer: Slideshow started by user');
        }

        function setupKeyboardHandlers() {
            // Handle keyup events for sustained press detection
            angular.element(document).on('keyup.slideshow', function(event) {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    // Clear sustained press timer
                    if (vm.arrowKeyPressTimer) {
                        $timeout.cancel(vm.arrowKeyPressTimer);
                        vm.arrowKeyPressTimer = null;
                        vm.arrowKeyAcceleration = 0;
                    }
                }
            });

            angular.element(document).on('keydown.slideshow', function(event) {
                // Don't process keyboard events if slideshow hasn't started
                if (!vm.hasStarted) {
                    return;
                }

                if (vm.annotationMode && event.key !== 'Escape' &&
                    !((event.ctrlKey || event.metaKey) && event.key === 'Enter')) {
                    return; // Allow normal typing in annotation mode
                }

                event.preventDefault();

                switch(event.key) {
                    // Playback Control (REQ-300)
                    case ' ': // Spacebar
                        if (vm.annotationMode) {
                            // Already in annotation mode, don't do anything
                            return;
                        } else if (vm.awaitingAnnotationKey) {
                            // Second consecutive spacebar - resume playback
                            vm.awaitingAnnotationKey = false;
                            vm.togglePlayback();
                        } else if (vm.isPaused) {
                            // First spacebar when paused - wait for annotation key
                            vm.awaitingAnnotationKey = true;
                            vm.lastSpacebarTime = Date.now();
                            // Set timeout to reset awaiting state
                            $timeout(() => {
                                if (vm.awaitingAnnotationKey && Date.now() - vm.lastSpacebarTime > 2000) {
                                    vm.awaitingAnnotationKey = false;
                                }
                            }, 2000);
                        } else {
                            // Playing - pause and wait for potential annotation
                            vm.togglePlayback();
                            vm.awaitingAnnotationKey = true;
                            vm.lastSpacebarTime = Date.now();
                            $timeout(() => {
                                if (vm.awaitingAnnotationKey && Date.now() - vm.lastSpacebarTime > 2000) {
                                    vm.awaitingAnnotationKey = false;
                                }
                            }, 2000);
                        }
                        break;

                    case 'ArrowRight':
                        if (vm.isPaused) {
                            // Navigate forward by 1 second when paused
                            vm.navigateBySeconds(1);
                        } else {
                            // Handle sustained press for speed increase
                            if (!event.repeat) {
                                // Initial press
                                vm.adjustSpeed(0.1);
                                vm.arrowKeyAcceleration = 0.1;
                                startSustainedSpeedChange(0.1);
                            }
                        }
                        break;

                    case 'ArrowLeft':
                        if (vm.isPaused) {
                            // Navigate backward by 1 second when paused
                            vm.navigateBySeconds(-1);
                        } else {
                            // Check for double press to jump to beginning
                            var now = Date.now();
                            if (vm.lastLeftArrowTime && (now - vm.lastLeftArrowTime) < 500) {
                                // Double press detected - jump to beginning
                                vm.player.currentTime(0);
                                vm.lastLeftArrowTime = 0;
                            } else if (!event.repeat) {
                                // Initial press - slow down
                                vm.lastLeftArrowTime = now;
                                vm.adjustSpeed(-0.1);
                                vm.arrowKeyAcceleration = -0.1;
                                startSustainedSpeedChange(-0.1);
                            }
                        }
                        break;

                    // Classification Actions (REQ-300)
                    case 'ArrowUp':
                        vm.classifyCase(vm.CLASSIFICATION.ACCEPTABLE);
                        break;

                    case 'ArrowDown':
                        vm.classifyCase(vm.CLASSIFICATION.FULL_REVIEW);
                        break;

                    // Annotation System (REQ-300)
                    default:
                        if (!vm.annotationMode && event.key !== 'Escape' &&
                            /^[a-zA-Z0-9]$/.test(event.key)) {
                            // Alphanumeric key - start annotation with current timestamp
                            vm.awaitingAnnotationKey = false;
                            vm.startAnnotation(event.key);
                        }
                        break;

                    // Session Control (REQ-300)
                    case 'Escape':
                        if (vm.annotationMode) {
                            vm.cancelAnnotation();
                        } else {
                            vm.showPatientNavigation();
                        }
                        break;
                }

                // Handle Ctrl+Enter (Windows) or CMD+Enter (Mac) for saving annotations
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && vm.annotationMode) {
                    vm.saveAnnotation();
                }

                $scope.$apply();
            });
        }

        function initializeVideoPlayer() {
            var videoElement = $element.find('video')[0];
            if (!videoElement) {
                $log.error('SlideshowViewer: Video element not found');
                return;
            }

            // Initialize Video.js player
            vm.player = videojs(videoElement, {
                controls: false, // We'll use custom keyboard controls
                autoplay: false,
                loop: true,
                playbackRates: [0.5, 1, 1.5, 2, 3, 4], // REQ-760: 0.5x to 4x speed
                responsive: true,
                fluid: true
            });

            vm.player.ready(() => {
                $log.info('SlideshowViewer: Video.js player initialized');
            });

            // Listen for player events
            vm.player.on('play', () => {
                vm.isPlaying = true;
                vm.isPaused = false;
                $scope.$apply();
            });

            vm.player.on('pause', () => {
                vm.isPlaying = false;
                vm.isPaused = true;
                $scope.$apply();
            });

            vm.player.on('ended', () => {
                // Default behavior: Full Review (REQ-740)
                if (!vm.hasUserClassified) {
                    vm.classifyCase(vm.CLASSIFICATION.FULL_REVIEW);
                }
            });
        }

        function loadCurrentCase() {
            var currentCase = vm.getCurrentCase();
            if (!currentCase) {
                $log.warn('SlideshowViewer: No current case to load');
                return;
            }

            vm.hasUserClassified = false;

            if (vm.player) {
                // Load video source
                vm.player.src({
                    src: currentCase.videoPath,
                    type: 'video/mp4'
                });

                // Set default timing (REQ-270: 10 seconds per loop)
                var defaultDuration = currentCase.reviewDuration || 10;

                // Modulate speed based on shift magnitude (REQ-280)
                if (currentCase.shiftMagnitude > 0.95) {
                    defaultDuration *= 1.5; // Larger shifts get longer review
                }

                $log.info('SlideshowViewer: Loaded case', currentCase.patientId, 'with duration', defaultDuration);
            }
        }

        function getCurrentCase() {
            return vm.sortedCases && vm.sortedCases[vm.currentCaseIndex];
        }

        function classifyCase(classification) {
            var currentCase = vm.getCurrentCase();
            if (!currentCase) return;

            vm.hasUserClassified = true;

            // Record classification with timestamp
            currentCase.classification = classification;
            currentCase.classifiedAt = new Date();
            currentCase.reviewDuration = vm.player ? vm.player.currentTime() : 0;

            // Provide visual feedback (REQ-310)
            vm.showClassificationFeedback = classification;
            $timeout(() => {
                vm.showClassificationFeedback = null;
            }, 1500);

            // Callback to parent component
            vm.onClassification({
                case: currentCase,
                classification: classification,
                index: vm.currentCaseIndex
            });

            // Move to next case
            if (vm.currentCaseIndex < vm.sortedCases.length - 1) {
                vm.currentCaseIndex++;
                loadCurrentCase();
            } else {
                // All cases completed
                vm.exitSlideshow();
            }

            $log.info('SlideshowViewer: Classified case', currentCase.patientId, 'as', classification);
        }

        function startAnnotation(initialKey) {
            if (vm.isPlaying) {
                vm.togglePlayback(); // Pause first
            }
            vm.annotationMode = true;
            vm.annotationText = initialKey || '';

            // Get current timestamp for display
            var timestamp = vm.player ? vm.player.currentTime() : 0;
            vm.annotationTimestamp = formatTimestamp(timestamp);

            $timeout(() => {
                var input = $element.find('#annotation-input')[0];
                if (input) {
                    input.value = vm.annotationText;
                    input.focus();
                    // Place cursor at end
                    input.setSelectionRange(input.value.length, input.value.length);
                }
            });
        }

        function formatTimestamp(seconds) {
            var minutes = Math.floor(seconds / 60);
            var secs = Math.floor(seconds % 60);
            return minutes + ':' + (secs < 10 ? '0' : '') + secs;
        }

        function saveAnnotation() {
            var currentCase = vm.getCurrentCase();
            if (currentCase && vm.annotationText.trim()) {
                currentCase.annotations = currentCase.annotations || [];
                currentCase.annotations.push({
                    text: vm.annotationText.trim(),
                    timestamp: vm.player ? vm.player.currentTime() : 0,
                    createdAt: new Date()
                });

                vm.onAnnotation({
                    case: currentCase,
                    annotation: vm.annotationText.trim()
                });
            }

            vm.annotationMode = false;
            vm.annotationText = '';
        }

        function cancelAnnotation() {
            vm.annotationMode = false;
            vm.annotationText = '';
        }

        function togglePlayback() {
            if (!vm.player) return;

            if (vm.isPlaying) {
                vm.player.pause();
            } else {
                vm.player.play();
            }
        }

        function adjustSpeed(delta) {
            if (!vm.player) return;

            vm.playbackSpeed = Math.max(0.5, Math.min(4.0, vm.playbackSpeed + delta));
            vm.player.playbackRate(vm.playbackSpeed);
        }

        function navigateBySeconds(seconds) {
            if (!vm.player || !vm.isPaused) return;

            var currentTime = vm.player.currentTime();
            var newTime = currentTime + seconds;

            // Ensure we don't go negative or beyond video duration
            var duration = vm.player.duration();
            newTime = Math.max(0, Math.min(duration, newTime));

            vm.player.currentTime(newTime);
        }

        function startSustainedSpeedChange(direction) {
            // Cancel any existing timer
            if (vm.arrowKeyPressTimer) {
                $timeout.cancel(vm.arrowKeyPressTimer);
            }

            // Set up recurring speed adjustment with acceleration
            function adjustWithAcceleration() {
                // Increase acceleration gradually
                vm.arrowKeyAcceleration = Math.min(Math.abs(vm.arrowKeyAcceleration) * 1.1, 0.5);
                vm.arrowKeyAcceleration = direction > 0 ? vm.arrowKeyAcceleration : -vm.arrowKeyAcceleration;

                vm.adjustSpeed(vm.arrowKeyAcceleration);

                // Continue adjusting if within limits
                if ((direction > 0 && vm.playbackSpeed < 4.0) ||
                    (direction < 0 && vm.playbackSpeed > 0.5)) {
                    vm.arrowKeyPressTimer = $timeout(adjustWithAcceleration, 200);
                }
            }

            // Start the acceleration after initial delay
            vm.arrowKeyPressTimer = $timeout(adjustWithAcceleration, 500);
        }

        function showPatientNavigation() {
            vm.showNavigationDialog = true;
        }

        function hidePatientNavigation() {
            vm.showNavigationDialog = false;
        }

        function navigateToCase(index) {
            if (index >= 0 && index < vm.sortedCases.length) {
                vm.currentCaseIndex = index;
                loadCurrentCase();
                vm.hidePatientNavigation();
            }
        }

        function undoLastClassification() {
            // Find the last classified case and remove classification
            for (var i = vm.currentCaseIndex - 1; i >= 0; i--) {
                if (vm.sortedCases[i].classification) {
                    delete vm.sortedCases[i].classification;
                    delete vm.sortedCases[i].classifiedAt;
                    vm.currentCaseIndex = i;
                    loadCurrentCase();
                    vm.hidePatientNavigation();
                    return;
                }
            }
        }

        function restartCurrentCase() {
            if (vm.player) {
                vm.player.currentTime(0);
                if (vm.isPlaying) {
                    vm.player.play();
                }
            }
            vm.hidePatientNavigation();
        }

        function exitSlideshow() {
            vm.onExit({
                completedCases: vm.sortedCases.filter(c => c.classification),
                totalCases: vm.sortedCases.length
            });
        }
    }
})();