/**
 * Integration Tests for MIRA Slide Show Workflow
 * Tests complete user workflows and system integration for REQ-3.5
 */

describe('Slideshow Workflow Integration', function() {
    'use strict';

    var $httpBackend, $compile, $rootScope, $timeout;
    var slideshowService, caseService;
    var element, scope;

    // Mock case data that would come from backend
    var mockQuickReviewCases = [
        {
            caseId: 'CASE_001',
            patientId: 'PAT001',
            treatmentSite: 'Brain',
            treatmentDate: '2025-09-14',
            shiftMagnitude: 0.92,
            videoPath: '/api/videos/slideshow/case_001.mp4',
            shiftVectors: [
                { x: 45, y: 35, direction: 'right', magnitude: 0.8 },
                { x: 60, y: 50, direction: 'up', magnitude: 0.5 }
            ],
            reviewDuration: 10,
            priority: 'normal'
        },
        {
            caseId: 'CASE_002',
            patientId: 'PAT002',
            treatmentSite: 'Lung',
            treatmentDate: '2025-09-14',
            shiftMagnitude: 1.15,
            videoPath: '/api/videos/slideshow/case_002.mp4',
            shiftVectors: [
                { x: 30, y: 70, direction: 'down', magnitude: 1.1 }
            ],
            reviewDuration: 15,
            priority: 'high'
        },
        {
            caseId: 'CASE_003',
            patientId: 'PAT003',
            treatmentSite: 'Prostate',
            treatmentDate: '2025-09-14',
            shiftMagnitude: 0.88,
            videoPath: '/api/videos/slideshow/case_003.mp4',
            reviewDuration: 8,
            priority: 'normal'
        }
    ];

    beforeEach(function() {
        module('mira.slideshow');
        module('mira.services');

        inject(function(_$httpBackend_, _$compile_, _$rootScope_, _$timeout_) {
            $httpBackend = _$httpBackend_;
            $compile = _$compile_;
            $rootScope = _$rootScope_;
            $timeout = _$timeout_;
        });

        // Mock Video.js
        window.videojs = jasmine.createSpy('videojs').and.returnValue({
            ready: jasmine.createSpy('ready').and.callFake(function(callback) { callback(); }),
            on: jasmine.createSpy('on'),
            src: jasmine.createSpy('src'),
            play: jasmine.createSpy('play'),
            pause: jasmine.createSpy('pause'),
            currentTime: jasmine.createSpy('currentTime').and.returnValue(0),
            playbackRate: jasmine.createSpy('playbackRate'),
            dispose: jasmine.createSpy('dispose')
        });

        scope = $rootScope.$new();
    });

    afterEach(function() {
        $httpBackend.verifyNoOutstandingExpectation();
        $httpBackend.verifyNoOutstandingRequest();
        delete window.videojs;
    });

    describe('Complete Review Workflow', function() {
        it('should load Quick Review cases and allow classification workflow', function() {
            // Mock API call to get Quick Review cases
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: mockQuickReviewCases });

            // Mock classification API calls
            $httpBackend.expectPOST('/api/cases/CASE_002/classify', {
                classification: 'Acceptable',
                reviewDuration: jasmine.any(Number),
                timestamp: jasmine.any(String)
            }).respond(200, { success: true });

            $httpBackend.expectPOST('/api/cases/CASE_001/classify', {
                classification: 'Full Review',
                reviewDuration: jasmine.any(Number),
                timestamp: jasmine.any(String)
            }).respond(200, { success: true });

            // Create slideshow component with service integration
            element = $compile(`
                <div ng-controller="SlideshowWorkflowController as ctrl">
                    <slideshow-viewer
                        ng-if="ctrl.cases.length > 0"
                        cases="ctrl.cases"
                        on-classification="ctrl.onClassification(case, classification, index)"
                        on-annotation="ctrl.onAnnotation(case, annotation)"
                        on-exit="ctrl.onExit(completedCases, totalCases)">
                    </slideshow-viewer>
                </div>
            `)(scope);

            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');

            // Verify cases are sorted by shift magnitude (highest first)
            expect(controller.sortedCases[0].shiftMagnitude).toBe(1.15); // CASE_002
            expect(controller.sortedCases[1].shiftMagnitude).toBe(0.92);  // CASE_001
            expect(controller.sortedCases[2].shiftMagnitude).toBe(0.88);  // CASE_003

            // Simulate user classification workflow
            // 1. Classify first case (highest shift) as Acceptable
            controller.classifyCase('Acceptable');
            scope.$digest();

            // 2. Classify second case as Full Review
            controller.classifyCase('Full Review');
            scope.$digest();

            $httpBackend.flush();

            // Verify workflow progression
            expect(controller.currentCaseIndex).toBe(2); // Should be on third case
        });

        it('should handle annotation workflow', function() {
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: [mockQuickReviewCases[0]] });

            $httpBackend.expectPOST('/api/cases/CASE_001/annotate', {
                annotation: 'Shift appears acceptable but verify alignment',
                timestamp: jasmine.any(Number),
                createdAt: jasmine.any(String)
            }).respond(200, { success: true });

            element = $compile(`
                <slideshow-viewer
                    cases="testCases"
                    on-annotation="onAnnotation(case, annotation)">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = [mockQuickReviewCases[0]];
            scope.onAnnotation = jasmine.createSpy('onAnnotation');
            scope.$digest();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');

            // Start annotation
            controller.startAnnotation();
            expect(controller.annotationMode).toBe(true);

            // Add annotation text
            controller.annotationText = 'Shift appears acceptable but verify alignment';

            // Save annotation
            controller.saveAnnotation();

            expect(scope.onAnnotation).toHaveBeenCalled();
            expect(controller.annotationMode).toBe(false);

            var currentCase = controller.getCurrentCase();
            expect(currentCase.annotations).toBeDefined();
            expect(currentCase.annotations[0].text).toBe('Shift appears acceptable but verify alignment');
        });
    });

    describe('Patient Navigation Workflow', function() {
        beforeEach(function() {
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: mockQuickReviewCases });

            element = $compile(`
                <slideshow-viewer
                    cases="testCases"
                    on-classification="onClassification(case, classification, index)">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = mockQuickReviewCases;
            scope.onClassification = jasmine.createSpy('onClassification');
            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();
        });

        it('should allow navigation between cases', function() {
            var controller = element.controller('slideshowViewer');

            // Start at first case (highest shift magnitude)
            expect(controller.currentCaseIndex).toBe(0);
            expect(controller.getCurrentCase().caseId).toBe('CASE_002');

            // Navigate to specific case
            controller.navigateToCase(2);
            expect(controller.currentCaseIndex).toBe(2);
            expect(controller.getCurrentCase().caseId).toBe('CASE_003');

            // Navigate back
            controller.navigateToCase(0);
            expect(controller.currentCaseIndex).toBe(0);
        });

        it('should support undo functionality', function() {
            var controller = element.controller('slideshowViewer');

            // Classify first case
            controller.classifyCase('Acceptable');
            expect(controller.currentCaseIndex).toBe(1);
            expect(controller.sortedCases[0].classification).toBe('Acceptable');

            // Classify second case
            controller.classifyCase('Full Review');
            expect(controller.currentCaseIndex).toBe(2);
            expect(controller.sortedCases[1].classification).toBe('Full Review');

            // Undo last classification
            controller.undoLastClassification();
            expect(controller.currentCaseIndex).toBe(1);
            expect(controller.sortedCases[1].classification).toBeUndefined();

            // Undo again
            controller.undoLastClassification();
            expect(controller.currentCaseIndex).toBe(0);
            expect(controller.sortedCases[0].classification).toBeUndefined();
        });
    });

    describe('Keyboard Integration Workflow', function() {
        it('should handle complete keyboard-driven workflow', function() {
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: mockQuickReviewCases });

            element = $compile(`
                <slideshow-viewer
                    cases="testCases"
                    on-classification="onClassification(case, classification, index)">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = mockQuickReviewCases;
            scope.onClassification = jasmine.createSpy('onClassification');
            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');

            // Simulate keyboard events
            var createKeyEvent = function(key, ctrlKey) {
                var event = new KeyboardEvent('keydown', {
                    key: key,
                    ctrlKey: ctrlKey || false,
                    bubbles: true
                });
                spyOn(event, 'preventDefault');
                return event;
            };

            // Start playback with spacebar
            var spaceEvent = createKeyEvent(' ');
            document.dispatchEvent(spaceEvent);
            expect(spaceEvent.preventDefault).toHaveBeenCalled();

            // Speed up with right arrow
            var rightEvent = createKeyEvent('ArrowRight');
            document.dispatchEvent(rightEvent);
            scope.$apply();
            expect(controller.playbackSpeed).toBe(1.1);

            // Start annotation with 'a' key
            var aEvent = createKeyEvent('a');
            document.dispatchEvent(aEvent);
            scope.$apply();
            expect(controller.annotationMode).toBe(true);

            // Simulate typing annotation and saving with Ctrl+Enter
            controller.annotationText = 'Test annotation';
            var ctrlEnterEvent = createKeyEvent('Enter', true);
            document.dispatchEvent(ctrlEnterEvent);
            scope.$apply();
            expect(controller.annotationMode).toBe(false);

            // Classify with up arrow
            var upEvent = createKeyEvent('ArrowUp');
            document.dispatchEvent(upEvent);
            scope.$apply();
            expect(scope.onClassification).toHaveBeenCalledWith(jasmine.objectContaining({
                classification: 'Acceptable'
            }));
        });
    });

    describe('Error Handling and Recovery', function() {
        it('should handle video loading errors gracefully', function() {
            var caseWithBadVideo = angular.copy(mockQuickReviewCases[0]);
            caseWithBadVideo.videoPath = '/api/videos/slideshow/nonexistent.mp4';

            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: [caseWithBadVideo] });

            element = $compile(`
                <slideshow-viewer cases="testCases">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = [caseWithBadVideo];
            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();

            // Component should still initialize without throwing errors
            var controller = element.controller('slideshowViewer');
            expect(controller.getCurrentCase()).toBeDefined();
        });

        it('should handle network errors during classification', function() {
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: [mockQuickReviewCases[0]] });

            $httpBackend.expectPOST('/api/cases/CASE_001/classify')
                .respond(500, { error: 'Server error' });

            element = $compile(`
                <slideshow-viewer
                    cases="testCases"
                    on-classification="onClassification(case, classification, index)">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = [mockQuickReviewCases[0]];
            scope.onClassification = jasmine.createSpy('onClassification');
            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');

            // Classification should still work locally even if server fails
            controller.classifyCase('Acceptable');
            expect(scope.onClassification).toHaveBeenCalled();
            expect(controller.getCurrentCase().classification).toBe('Acceptable');

            $httpBackend.flush();
        });
    });

    describe('Performance and Timing', function() {
        it('should meet response time requirements (REQ-750)', function() {
            $httpBackend.expectGET('/api/cases/quick-review')
                .respond(200, { cases: mockQuickReviewCases });

            element = $compile(`
                <slideshow-viewer cases="testCases">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = mockQuickReviewCases;
            scope.$digest();
            $httpBackend.flush();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');

            // Test keyboard response time
            var startTime = performance.now();

            var keyEvent = new KeyboardEvent('keydown', {
                key: 'ArrowUp',
                bubbles: true
            });
            spyOn(keyEvent, 'preventDefault');

            document.dispatchEvent(keyEvent);
            scope.$apply();

            var endTime = performance.now();
            var responseTime = endTime - startTime;

            // Should be well under 100ms requirement
            expect(responseTime).toBeLessThan(100);
        });

        it('should handle default timing configuration (REQ-270)', function() {
            var caseWithCustomTiming = angular.copy(mockQuickReviewCases[0]);
            caseWithCustomTiming.reviewDuration = 15; // Custom duration

            element = $compile(`
                <slideshow-viewer cases="testCases">
                </slideshow-viewer>
            `)(scope);

            scope.testCases = [caseWithCustomTiming];
            scope.$digest();
            $timeout.flush();

            var controller = element.controller('slideshowViewer');
            var currentCase = controller.getCurrentCase();

            expect(currentCase.reviewDuration).toBe(15);
        });
    });
});