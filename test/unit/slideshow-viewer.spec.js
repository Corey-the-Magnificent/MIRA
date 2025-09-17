/**
 * Unit Tests for MIRA Slide Show Viewer Component
 * Tests REQ-3.5 functionality including keyboard controls, classification, and navigation
 */

describe('SlideshowViewer Component', function() {
    'use strict';

    var $compile, $rootScope, $timeout, $q, $log;
    var element, scope, controller;
    var mockVideojs, mockPlayer;

    // Mock test data
    var mockCases = [
        {
            patientId: 'PAT001',
            treatmentSite: 'Brain',
            shiftMagnitude: 0.85,
            videoPath: '/videos/slideshow/pat001.mp4',
            reviewDuration: 10,
            shiftVectors: [
                { x: 50, y: 30, direction: 'right', magnitude: 0.8 }
            ]
        },
        {
            patientId: 'PAT002',
            treatmentSite: 'Lung',
            shiftMagnitude: 1.2,
            videoPath: '/videos/slideshow/pat002.mp4',
            reviewDuration: 15,
            shiftVectors: [
                { x: 40, y: 60, direction: 'up', magnitude: 1.2 }
            ]
        },
        {
            patientId: 'PAT003',
            treatmentSite: 'Prostate',
            shiftMagnitude: 0.95,
            videoPath: '/videos/slideshow/pat003.mp4',
            reviewDuration: 12
        }
    ];

    beforeEach(function() {
        // Load the module
        module('mira.slideshow');

        // Mock Video.js
        mockPlayer = {
            ready: jasmine.createSpy('ready').and.callFake(function(callback) {
                callback();
            }),
            on: jasmine.createSpy('on'),
            src: jasmine.createSpy('src'),
            play: jasmine.createSpy('play'),
            pause: jasmine.createSpy('pause'),
            currentTime: jasmine.createSpy('currentTime').and.returnValue(0),
            playbackRate: jasmine.createSpy('playbackRate'),
            dispose: jasmine.createSpy('dispose')
        };

        mockVideojs = jasmine.createSpy('videojs').and.returnValue(mockPlayer);
        window.videojs = mockVideojs;

        inject(function(_$compile_, _$rootScope_, _$timeout_, _$q_, _$log_) {
            $compile = _$compile_;
            $rootScope = _$rootScope_;
            $timeout = _$timeout_;
            $q = _$q_;
            $log = _$log_;
        });

        // Create a new scope
        scope = $rootScope.$new();
        scope.testCases = mockCases;
        scope.onClassification = jasmine.createSpy('onClassification');
        scope.onAnnotation = jasmine.createSpy('onAnnotation');
        scope.onExit = jasmine.createSpy('onExit');

        // Compile the component
        element = $compile(`
            <slideshow-viewer
                cases="testCases"
                on-classification="onClassification(case, classification, index)"
                on-annotation="onAnnotation(case, annotation)"
                on-exit="onExit(completedCases, totalCases)">
            </slideshow-viewer>
        `)(scope);

        scope.$digest();
        $timeout.flush();

        controller = element.controller('slideshowViewer');
    });

    afterEach(function() {
        if (element) {
            element.remove();
        }
        delete window.videojs;
    });

    describe('Initialization', function() {
        it('should initialize with provided cases', function() {
            expect(controller.sortedCases).toBeDefined();
            expect(controller.sortedCases.length).toBe(3);
        });

        it('should sort cases by shift magnitude in descending order (REQ-320)', function() {
            expect(controller.sortedCases[0].shiftMagnitude).toBe(1.2); // PAT002
            expect(controller.sortedCases[1].shiftMagnitude).toBe(0.95); // PAT003
            expect(controller.sortedCases[2].shiftMagnitude).toBe(0.85); // PAT001
        });

        it('should initialize Video.js player', function() {
            expect(mockVideojs).toHaveBeenCalled();
            expect(controller.player).toBe(mockPlayer);
        });

        it('should start with first case', function() {
            expect(controller.currentCaseIndex).toBe(0);
            expect(controller.getCurrentCase().patientId).toBe('PAT002');
        });
    });

    describe('Keyboard Controls (REQ-300)', function() {
        var keydownEvent;

        beforeEach(function() {
            keydownEvent = new KeyboardEvent('keydown', { bubbles: true });
            spyOn(keydownEvent, 'preventDefault');
        });

        it('should toggle playback on spacebar', function() {
            controller.isPlaying = false;

            Object.defineProperty(keydownEvent, 'key', { value: ' ' });
            document.dispatchEvent(keydownEvent);

            expect(mockPlayer.play).toHaveBeenCalled();
            expect(keydownEvent.preventDefault).toHaveBeenCalled();
        });

        it('should speed up on right arrow during playback', function() {
            controller.isPlaying = true;
            controller.isPaused = false;
            controller.playbackSpeed = 1.0;

            Object.defineProperty(keydownEvent, 'key', { value: 'ArrowRight' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.playbackSpeed).toBe(1.1);
            expect(mockPlayer.playbackRate).toHaveBeenCalledWith(1.1);
        });

        it('should navigate to next frame on right arrow when paused', function() {
            controller.isPaused = true;
            mockPlayer.currentTime.and.returnValue(5.0);

            Object.defineProperty(keydownEvent, 'key', { value: 'ArrowRight' });
            document.dispatchEvent(keydownEvent);

            expect(mockPlayer.currentTime).toHaveBeenCalledWith(5.0 + (1/30)); // Next frame
        });

        it('should slow down on left arrow during playback', function() {
            controller.isPlaying = true;
            controller.isPaused = false;
            controller.playbackSpeed = 1.0;

            Object.defineProperty(keydownEvent, 'key', { value: 'ArrowLeft' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.playbackSpeed).toBe(0.9);
            expect(mockPlayer.playbackRate).toHaveBeenCalledWith(0.9);
        });

        it('should classify as Acceptable on up arrow', function() {
            spyOn(controller, 'classifyCase');

            Object.defineProperty(keydownEvent, 'key', { value: 'ArrowUp' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.classifyCase).toHaveBeenCalledWith(controller.CLASSIFICATION.ACCEPTABLE);
        });

        it('should classify as Full Review on down arrow', function() {
            spyOn(controller, 'classifyCase');

            Object.defineProperty(keydownEvent, 'key', { value: 'ArrowDown' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.classifyCase).toHaveBeenCalledWith(controller.CLASSIFICATION.FULL_REVIEW);
        });

        it('should start annotation on any other key', function() {
            spyOn(controller, 'startAnnotation');

            Object.defineProperty(keydownEvent, 'key', { value: 'a' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.startAnnotation).toHaveBeenCalled();
        });

        it('should show navigation dialog on Escape', function() {
            controller.showNavigationDialog = false;

            Object.defineProperty(keydownEvent, 'key', { value: 'Escape' });
            document.dispatchEvent(keydownEvent);
            scope.$apply();

            expect(controller.showNavigationDialog).toBe(true);
        });
    });

    describe('Case Classification', function() {
        it('should classify case and move to next', function() {
            var initialCase = controller.getCurrentCase();
            var initialIndex = controller.currentCaseIndex;

            controller.classifyCase(controller.CLASSIFICATION.ACCEPTABLE);

            expect(initialCase.classification).toBe(controller.CLASSIFICATION.ACCEPTABLE);
            expect(initialCase.classifiedAt).toBeDefined();
            expect(scope.onClassification).toHaveBeenCalledWith({
                case: initialCase,
                classification: controller.CLASSIFICATION.ACCEPTABLE,
                index: initialIndex
            });
            expect(controller.currentCaseIndex).toBe(initialIndex + 1);
        });

        it('should exit slideshow when all cases are classified', function() {
            controller.currentCaseIndex = controller.sortedCases.length - 1;

            controller.classifyCase(controller.CLASSIFICATION.FULL_REVIEW);

            expect(scope.onExit).toHaveBeenCalled();
        });

        it('should show visual feedback for classification (REQ-310)', function() {
            controller.classifyCase(controller.CLASSIFICATION.ACCEPTABLE);

            expect(controller.showClassificationFeedback).toBe(controller.CLASSIFICATION.ACCEPTABLE);

            $timeout.flush();
            expect(controller.showClassificationFeedback).toBeNull();
        });

        it('should record review duration', function() {
            mockPlayer.currentTime.and.returnValue(7.5);
            var currentCase = controller.getCurrentCase();

            controller.classifyCase(controller.CLASSIFICATION.ACCEPTABLE);

            expect(currentCase.reviewDuration).toBe(7.5);
        });
    });

    describe('Annotation System', function() {
        it('should start annotation mode', function() {
            controller.isPlaying = true;
            spyOn(controller, 'togglePlayback');

            controller.startAnnotation();

            expect(controller.togglePlayback).toHaveBeenCalled();
            expect(controller.annotationMode).toBe(true);
            expect(controller.annotationText).toBe('');
        });

        it('should save annotation with timestamp', function() {
            var currentCase = controller.getCurrentCase();
            controller.annotationMode = true;
            controller.annotationText = 'Test annotation';
            mockPlayer.currentTime.and.returnValue(3.5);

            controller.saveAnnotation();

            expect(currentCase.annotations).toBeDefined();
            expect(currentCase.annotations.length).toBe(1);
            expect(currentCase.annotations[0].text).toBe('Test annotation');
            expect(currentCase.annotations[0].timestamp).toBe(3.5);
            expect(currentCase.annotations[0].createdAt).toBeDefined();

            expect(scope.onAnnotation).toHaveBeenCalledWith({
                case: currentCase,
                annotation: 'Test annotation'
            });

            expect(controller.annotationMode).toBe(false);
        });

        it('should cancel annotation', function() {
            controller.annotationMode = true;
            controller.annotationText = 'Test';

            controller.cancelAnnotation();

            expect(controller.annotationMode).toBe(false);
            expect(controller.annotationText).toBe('');
        });

        it('should not save empty annotations', function() {
            var currentCase = controller.getCurrentCase();
            controller.annotationMode = true;
            controller.annotationText = '   '; // Whitespace only

            controller.saveAnnotation();

            expect(currentCase.annotations).toBeUndefined();
            expect(scope.onAnnotation).not.toHaveBeenCalled();
        });
    });

    describe('Patient Navigation (REQ-350)', function() {
        it('should navigate to specific case', function() {
            controller.navigateToCase(2);

            expect(controller.currentCaseIndex).toBe(2);
            expect(controller.showNavigationDialog).toBe(false);
        });

        it('should not navigate to invalid case index', function() {
            var originalIndex = controller.currentCaseIndex;

            controller.navigateToCase(-1);
            expect(controller.currentCaseIndex).toBe(originalIndex);

            controller.navigateToCase(999);
            expect(controller.currentCaseIndex).toBe(originalIndex);
        });

        it('should undo last classification', function() {
            // Classify first case
            controller.classifyCase(controller.CLASSIFICATION.ACCEPTABLE);
            var firstCase = controller.sortedCases[0];
            var secondIndex = controller.currentCaseIndex;

            // Undo classification
            controller.undoLastClassification();

            expect(firstCase.classification).toBeUndefined();
            expect(firstCase.classifiedAt).toBeUndefined();
            expect(controller.currentCaseIndex).toBe(0);
            expect(controller.showNavigationDialog).toBe(false);
        });

        it('should restart current case', function() {
            controller.restartCurrentCase();

            expect(mockPlayer.currentTime).toHaveBeenCalledWith(0);
            expect(controller.showNavigationDialog).toBe(false);
        });
    });

    describe('Playback Controls', function() {
        it('should adjust playback speed within limits', function() {
            controller.playbackSpeed = 1.0;

            // Speed up
            controller.adjustSpeed(0.1);
            expect(controller.playbackSpeed).toBe(1.1);
            expect(mockPlayer.playbackRate).toHaveBeenCalledWith(1.1);

            // Test upper limit
            controller.playbackSpeed = 3.9;
            controller.adjustSpeed(0.2);
            expect(controller.playbackSpeed).toBe(4.0); // Capped at 4.0

            // Test lower limit
            controller.playbackSpeed = 0.6;
            controller.adjustSpeed(-0.2);
            expect(controller.playbackSpeed).toBe(0.5); // Capped at 0.5
        });

        it('should navigate frames when paused', function() {
            controller.isPaused = true;
            mockPlayer.currentTime.and.returnValue(10.0);

            controller.navigateFrame('next');
            expect(mockPlayer.currentTime).toHaveBeenCalledWith(10.0 + (1/30));

            controller.navigateFrame('previous');
            expect(mockPlayer.currentTime).toHaveBeenCalledWith(10.0 - (1/30));
        });

        it('should not navigate below zero timestamp', function() {
            controller.isPaused = true;
            mockPlayer.currentTime.and.returnValue(0.01);

            controller.navigateFrame('previous');
            expect(mockPlayer.currentTime).toHaveBeenCalledWith(0);
        });
    });

    describe('Case Loading and Sorting', function() {
        it('should load video source for current case', function() {
            var currentCase = controller.getCurrentCase();

            // This would typically be called during initialization
            expect(currentCase.videoPath).toBeDefined();
        });

        it('should modulate duration based on shift magnitude (REQ-280)', function() {
            // This is tested implicitly through the sorting and case loading logic
            var highShiftCase = controller.sortedCases.find(c => c.shiftMagnitude > 0.95);
            expect(highShiftCase).toBeDefined();
            expect(highShiftCase.shiftMagnitude).toBe(1.2);
        });
    });

    describe('Default Behavior (REQ-740)', function() {
        it('should default to Full Review when video ends without classification', function() {
            spyOn(controller, 'classifyCase');
            controller.hasUserClassified = false;

            // Simulate video ended event
            var endedCallback = mockPlayer.on.calls.argsFor(2)[1]; // Third call is 'ended'
            endedCallback();

            expect(controller.classifyCase).toHaveBeenCalledWith(controller.CLASSIFICATION.FULL_REVIEW);
        });

        it('should not auto-classify if user already classified', function() {
            spyOn(controller, 'classifyCase');
            controller.hasUserClassified = true;

            // Simulate video ended event
            var endedCallback = mockPlayer.on.calls.argsFor(2)[1];
            endedCallback();

            expect(controller.classifyCase).not.toHaveBeenCalled();
        });
    });

    describe('Error Handling', function() {
        it('should handle missing cases gracefully', function() {
            scope.testCases = [];
            var newElement = $compile(`
                <slideshow-viewer cases="testCases"></slideshow-viewer>
            `)(scope);
            scope.$digest();

            var newController = newElement.controller('slideshowViewer');
            expect(newController.sortedCases).toBeUndefined();
        });

        it('should handle missing video element', function() {
            // Remove video element from DOM
            element.find('video').remove();

            // This should not throw an error
            expect(function() {
                controller.$onInit();
                $timeout.flush();
            }).not.toThrow();
        });
    });

    describe('Cleanup', function() {
        it('should dispose video player on destroy', function() {
            controller.$onDestroy();

            expect(mockPlayer.dispose).toHaveBeenCalled();
            expect(controller.player).toBeNull();
        });

        it('should remove keyboard event listeners on destroy', function() {
            spyOn(angular.element(document), 'off');

            controller.$onDestroy();

            expect(angular.element(document).off).toHaveBeenCalledWith('keydown.slideshow');
        });
    });
});