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

        // Routing functions
        vm.isHomePage = function() {
            return $location.path() === '/' || $location.path() === '';
        };

        vm.isSlideshowPage = function() {
            return $location.path() === '/slideshow';
        };

        vm.isSummaryPage = function() {
            return $location.path() === '/summary';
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
        vm.getHighPriorityCases = getHighPriorityCases;
        vm.selectTask = selectTask;
        vm.resetSession = resetSession;

        // Initialize
        init();

        function init() {
            console.log('MainController initializing...');

            // Initialize routing - set default route if none specified
            if ($location.path() === '') {
                $location.path('/');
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
                        patientId: 'TASK001',
                        patientName: 'SHANNON FLEMING',
                        treatmentSite: 'Brain',
                        treatmentDate: '2025-09-14',
                        shiftMagnitude: 0.92,
                        videoPath: 'videos/slideshow/27.08.2025_03.50.58_REC.mp4',
                        shiftVectors: [
                            { x: 45, y: 35, direction: 'right', magnitude: 0.8 }
                        ],
                        reviewDuration: 10,
                        priority: 'normal'
                    },
                    {
                        caseId: 'CASE_002',
                        patientId: 'TASK002',
                        patientName: 'COREY GARDNER',
                        treatmentSite: 'Thoracic',
                        treatmentDate: '2025-09-14',
                        shiftMagnitude: 1.15,
                        videoPath: 'videos/slideshow/28.08.2025_01.27.22_REC.mp4',
                        shiftVectors: [
                            { x: 30, y: 70, direction: 'down', magnitude: 1.1 }
                        ],
                        reviewDuration: 15,
                        priority: 'high'
                    },
                    {
                        caseId: 'CASE_003',
                        patientId: 'TASK003',
                        patientName: 'FELIPE BOWEN',
                        treatmentSite: 'Pelvic',
                        treatmentDate: '2025-09-14',
                        shiftMagnitude: 0.88,
                        videoPath: 'videos/slideshow/29.08.2025_05.17.16_REC.mp4',
                        reviewDuration: 8,
                        priority: 'normal'
                    }
                ];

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
            console.log('Starting slideshow review...');
            $location.path('/slideshow');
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

        function onSlideshowExit(completedCases, totalCases) {
            console.log('Slideshow completed - onSlideshowExit called');
            console.log('Completed cases:', completedCases);
            console.log('Total cases:', totalCases);
            console.log('Session classifications:', vm.sessionClassifications);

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
                        } else if (classification === 'Full Review') {
                            task.status = 'Full Review';
                            task.statusLetter = 'F';
                            task.statusClass = 'status-full-review';
                        }
                        console.log('Updated task', task.id, 'status to', task.status);
                    }
                });

                // Clear the session classifications
                vm.sessionClassifications = {};
            } else {
                console.log('No session classifications found');
            }

            $location.path('/summary');
            vm.completedSession = {
                completedCases: completedCases,
                totalCases: totalCases,
                completionRate: (completedCases.length / totalCases) * 100
            };
        }

        function returnToQueue() {
            vm.completedSession = null;
            refreshCases();
        }

        function resetSession() {
            console.log('Resetting session - clearing all classifications');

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

            // Navigate back to homepage
            $location.path('/');

            console.log('Session reset complete - all tasks set to Quick Review');
        }

        function reloadApplication() {
            window.location.reload();
        }

        function getHighPriorityCases() {
            return vm.quickReviewCases.filter(function(c) {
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
            <div class="slideshow-viewer">
                <div class="case-header">
                    <div class="case-info">
                        <h3>Quick Review - Case {{$ctrl.currentCaseIndex + 1}} of {{$ctrl.cases.length}}</h3>
                        <div class="patient-info" ng-if="$ctrl.getCurrentCase()">
                            <span class="patient-id">Patient: {{$ctrl.getCurrentCase().patientName}}</span>
                            <span class="treatment-site">Site: {{$ctrl.getCurrentCase().treatmentSite}}</span>
                            <span class="shift-magnitude">Shift: {{$ctrl.getCurrentCase().shiftMagnitude | number:2}}cm</span>
                        </div>
                    </div>
                    <div class="controls-info">
                        <div class="speed-indicator">Speed: {{$ctrl.playbackSpeed | number:1}}x</div>
                        <div class="status-indicator" ng-class="{'playing': $ctrl.isPlaying, 'paused': !$ctrl.isPlaying}">
                            {{$ctrl.isPlaying ? 'Playing' : 'Paused'}}
                        </div>
                    </div>
                </div>

                <div class="video-container">
                    <video id="slideshow-video" class="video-js vjs-default-skin"
                           data-setup="{}" preload="auto" width="800" height="600">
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

                <!-- Keyboard Help - Hidden behind info button -->
                <button class="help-toggle-btn" ng-click="$ctrl.showKeyboardHelp = !$ctrl.showKeyboardHelp" title="Show/Hide Keyboard Help">
                    <i class="fas fa-info-circle"></i>
                </button>

                <div class="keyboard-help" ng-show="$ctrl.showKeyboardHelp">
                    <div class="help-section">
                        <h5>Playback</h5>
                        <ul>
                            <li><kbd>Space</kbd> Pause/Resume</li>
                            <li><kbd>→</kbd> Speed Up / Next Second</li>
                            <li><kbd>←</kbd> Slow Down / Prev Second</li>
                            <li><kbd>←←←</kbd> Reverse to Start</li>
                        </ul>
                    </div>
                    <div class="help-section">
                        <h5>Classification</h5>
                        <ul>
                            <li><kbd>↑</kbd> Acceptable</li>
                            <li><kbd>↓</kbd> Full Review</li>
                        </ul>
                    </div>
                    <div class="help-section">
                        <h5>Other</h5>
                        <ul>
                            <li><kbd>Any Key</kbd> Annotate</li>
                            <li><kbd>Esc</kbd> Navigation</li>
                        </ul>
                    </div>
                </div>
            </div>
        `,
        bindings: {
            cases: '<',
            onClassification: '&',
            onAnnotation: '&',
            onExit: '&'
        },
        controller: ['$scope', '$timeout', function($scope, $timeout) {
            var vm = this;

            vm.currentCaseIndex = 0;
            vm.player = null;
            vm.isPlaying = false;
            vm.playbackSpeed = 1.0;
            vm.showAnnotation = false;
            vm.showNavigationModal = false;
            vm.annotationText = '';
            vm.annotations = [];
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

            // Patient tasks data for sidebar
            vm.patientTasks = [];

            vm.$onInit = function() {
                if (!vm.cases || vm.cases.length === 0) return;

                // Sort cases by shift magnitude (highest first)
                vm.sortedCases = vm.cases.sort(function(a, b) {
                    return b.shiftMagnitude - a.shiftMagnitude;
                });

                console.log('Slideshow component initializing...');

                $timeout(function() {
                    initializeVideoPlayer();
                    loadCurrentCase();
                    setupKeyboardHandlers();
                    loadPersistedAnnotations(); // Load saved annotations instead of test data
                    initializePatientTasks(); // Initialize patient tasks for sidebar
                }, 100);
            };

            vm.$onDestroy = function() {
                if (vm.player) {
                    vm.player.dispose();
                }
                // Remove event listeners when component is destroyed
                if (vm.handleKeyDown) {
                    document.removeEventListener('keydown', vm.handleKeyDown, true);
                }
                if (vm.handleKeyUp) {
                    document.removeEventListener('keyup', vm.handleKeyUp, true);
                }
            };

            vm.getCurrentCase = function() {
                return vm.sortedCases && vm.sortedCases[vm.currentCaseIndex];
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
                showJumpFeedback('📍 ' + vm.formatTime(annotation.videoTime));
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
                var videoElement = document.getElementById('slideshow-video');
                if (!videoElement) return;

                vm.player = videojs(videoElement, {
                    controls: true,
                    autoplay: false,
                    loop: true,
                    playbackRates: [0.5, 1, 1.5, 2, 3, 4],
                    responsive: true,
                    fluid: true,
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
            }


            function loadCurrentCase() {
                var currentCase = vm.getCurrentCase();
                if (!currentCase || !vm.player) return;

                // Load the actual video source
                vm.player.src({
                    src: currentCase.videoPath,
                    type: 'video/mp4'
                });

                console.log('Loaded case:', currentCase.patientId, 'with video:', currentCase.videoPath);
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
                    console.log('Keydown event:', event.key, event.code, 'annotationMode:', vm.annotationMode, 'alphanumericKeyPressed:', vm.alphanumericKeyPressed);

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

                // Add event listeners
                document.addEventListener('keydown', handleKeyDown, true);
                document.addEventListener('keyup', handleKeyUp, true);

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
                showJumpFeedback('+1s');
            }

            function previousSecond() {
                if (!vm.player || vm.isPlaying) return;
                var currentTime = vm.player.currentTime();
                var newTime = Math.max(0, currentTime - 1);
                vm.player.currentTime(newTime);
                console.log('Previous second at:', newTime);
                showJumpFeedback('-1s');
            }

            function jumpToBeginning() {
                if (!vm.player) return;
                vm.player.currentTime(0);
                // Reset to normal speed when jumping to beginning
                vm.playbackSpeed = 1.0;
                vm.player.playbackRate(vm.playbackSpeed);
                console.log('Jumped to beginning and reset to normal speed');
                showJumpFeedback('⏮️ Beginning (1.0x)');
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

            function showSpeedFeedback(message) {
                message = message || ('Speed: ' + vm.playbackSpeed.toFixed(1) + 'x');

                var container = document.querySelector('.video-container');
                if (!container) return;

                var feedback = document.createElement('div');
                feedback.className = 'speed-feedback';
                feedback.textContent = message;
                feedback.style.cssText = `
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    background: rgba(74, 158, 255, 0.9);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 4px;
                    z-index: 20;
                    font-size: 14px;
                    font-weight: bold;
                `;

                container.appendChild(feedback);

                setTimeout(function() {
                    if (feedback.parentNode) {
                        feedback.parentNode.removeChild(feedback);
                    }
                }, 1000);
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
                showJumpFeedback('‹‹ 10s');
            };

            vm.jumpForward = function() {
                if (!vm.player) return;
                var currentTime = vm.player.currentTime();
                var duration = vm.player.duration();
                var newTime = Math.min(duration || currentTime + 10, currentTime + 10);
                vm.player.currentTime(newTime);
                console.log('Jumped forward 10s to:', newTime);
                showJumpFeedback('10s ››');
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

                currentCase.classification = classification;
                currentCase.classifiedAt = new Date();

                console.log('Classified:', currentCase.patientId, 'as', classification);

                vm.onClassification({
                    case: currentCase,
                    classification: classification,
                    index: vm.currentCaseIndex
                });

                // Move to next case or exit
                if (vm.currentCaseIndex < vm.sortedCases.length - 1) {
                    vm.currentCaseIndex++;
                    loadCurrentCase();
                } else {
                    // All cases completed
                    vm.onExit({
                        completedCases: vm.sortedCases.filter(function(c) { return c.classification; }),
                        totalCases: vm.sortedCases.length
                    });
                }
            }

            /**
             * Initialize patient tasks data for the sidebar
             */
            function initializePatientTasks() {
                vm.patientTasks = [
                    {
                        id: 'PAT001',
                        taskName: 'Review Breast Session',
                        patientName: 'SHANNON FLEMING',
                        captureDate: 'Dec 16, 2022',
                        status: 'Quick Review',
                        statusClass: 'status-quick-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT002',
                        taskName: 'Review Thoracic Session',
                        patientName: 'COREY GARDNER',
                        captureDate: 'Mar 11, 2025',
                        status: 'Acceptable',
                        statusClass: 'status-acceptable',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT003',
                        taskName: 'Review OTV Session',
                        patientName: 'COREY GARDNER',
                        captureDate: 'Apr 4, 2025',
                        status: 'Full Review',
                        statusClass: 'status-full-review',
                        taskIcon: 'fa-video'
                    },
                    {
                        id: 'PAT004',
                        taskName: 'Review Simulation Order',
                        patientName: 'FELIPE BOWEN',
                        captureDate: 'Apr 22, 2025',
                        status: 'Quick Review',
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
            angular.bootstrap(document, ['mira']);
            console.log('Angular app bootstrapped successfully');
        } catch (error) {
            console.error('Error bootstrapping Angular:', error);
        }
    });

})();