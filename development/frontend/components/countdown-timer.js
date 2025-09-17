/**
 * MIRA Countdown Timer Component
 * Implements REQ-299.1: Reusable countdown timer with patient name display
 *
 * Features:
 * - Configurable countdown duration (1-5 seconds)
 * - Patient information display
 * - Skip functionality
 * - Callback support
 * - Smooth animations
 */

(function() {
    'use strict';

    angular.module('mira.components', [])
        .component('countdownTimer', {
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

            // Auto-start if enabled (default true)
            if (vm.autoStart !== false) {
                $timeout(function() {
                    start();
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

            // Force a digest cycle to ensure the view updates immediately
            if (!$scope.$$phase) {
                $scope.$apply();
            }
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
                $timeout(function() {
                    vm.onComplete();
                });
            }
        }

        function skip() {
            console.log('Countdown Timer: Skipped by user');
            stop();

            // Trigger skip callback
            if (vm.onSkip) {
                $timeout(function() {
                    vm.onSkip();
                });
            }
        }

        function setupKeyHandler() {
            keyHandler = function(event) {
                // Skip on any key press
                if (vm.isVisible) {
                    console.log('Countdown timer intercepting key:', event.key);
                    event.preventDefault();
                    event.stopPropagation();  // Stop event from bubbling to parent handlers
                    event.stopImmediatePropagation();  // Stop other handlers on same element
                    skip();
                    return false; // Extra insurance to stop event
                }
            };

            // Use native addEventListener with capture:true to intercept BEFORE other handlers
            document.addEventListener('keydown', keyHandler, true);
        }

        function removeKeyHandler() {
            if (keyHandler) {
                // Remove using the same method we added it
                document.removeEventListener('keydown', keyHandler, true);
                keyHandler = null;
            }
        }

        function cleanup() {
            stop();
            removeKeyHandler();
        }
    }
})();