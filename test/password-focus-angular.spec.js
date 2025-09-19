const { test, expect } = require('@playwright/test');

test.describe('Angular Password Field Focus Issue', () => {
  test('reproduce focus loss when Angular digest occurs during typing', async ({ page }) => {
    console.log('Setting up Angular test environment...');
    await page.goto('http://localhost:8080');
    await page.waitForTimeout(2000);

    // Create a test scenario that mimics the real dialog with Angular bindings
    await page.evaluate(() => {
      // Create a test controller
      const testHTML = `
        <div id="test-container" ng-controller="TestController as test">
          <div class="approval-dialog-overlay" ng-if="test.showDialog">
            <div class="approval-dialog-container">
              <h2>Test Approval Dialog</h2>
              <div>Model value: {{test.password}}</div>
              <input type="password"
                     id="test-password"
                     ng-model="test.password"
                     placeholder="Enter password"
                     auto-focus>
              <button ng-click="test.approve()">Approve</button>
            </div>
          </div>
          <button id="show-dialog" ng-click="test.showPasswordDialog()">Show Dialog</button>
        </div>
      `;

      // Clear and set up container
      const container = document.createElement('div');
      container.innerHTML = testHTML;
      document.body.appendChild(container);

      // Define test controller
      angular.module('mira').controller('TestController', ['$scope', '$timeout', function($scope, $timeout) {
        const vm = this;
        vm.showDialog = false;
        vm.password = '';

        vm.showPasswordDialog = function() {
          vm.showDialog = true;
          vm.password = '';

          // Simulate the real behavior with focus attempts
          $timeout(function() {
            const field = document.getElementById('test-password');
            if (field) {
              field.focus();
              console.log('Controller: Focused password field');
            }
          }, 100);
        };

        vm.approve = function() {
          console.log('Approved with password:', vm.password);
        };

        // Simulate digest cycles that might steal focus
        let digestCount = 0;
        const interval = setInterval(() => {
          if (vm.showDialog && digestCount < 10) {
            $scope.$apply();
            digestCount++;
            console.log('Digest cycle', digestCount);
          } else if (digestCount >= 10) {
            clearInterval(interval);
          }
        }, 200);
      }]);

      // Bootstrap the test container
      angular.bootstrap(document.getElementById('test-container'), ['mira']);
    });

    await page.waitForTimeout(500);

    // Click button to show dialog
    const showButton = page.locator('#show-dialog');
    await expect(showButton).toBeVisible({ timeout: 5000 });
    await showButton.click();
    console.log('Clicked show dialog button');

    await page.waitForTimeout(500);

    // Get password field
    const passwordField = page.locator('#test-password');
    await expect(passwordField).toBeVisible({ timeout: 5000 });
    console.log('Password field is visible');

    // Monitor focus state while typing
    const testText = 'password123';
    const focusLog = [];

    for (let i = 0; i < testText.length; i++) {
      const char = testText[i];

      // Check focus before
      const beforeFocus = await passwordField.evaluate(el => el === document.activeElement);

      // Type character
      await page.keyboard.press(char);
      await page.waitForTimeout(100); // Wait for potential digest cycle

      // Check focus after
      const afterFocus = await passwordField.evaluate(el => el === document.activeElement);
      const value = await passwordField.inputValue();

      focusLog.push({
        char,
        beforeFocus,
        afterFocus,
        value,
        lostFocus: beforeFocus && !afterFocus
      });

      if (beforeFocus && !afterFocus) {
        console.log(`FOCUS LOST after typing '${char}'!`);
        // Try to refocus
        await passwordField.click();
      }
    }

    // Print focus log
    console.log('\nFocus log:');
    focusLog.forEach((entry, i) => {
      console.log(`  ${i+1}. '${entry.char}': before=${entry.beforeFocus}, after=${entry.afterFocus}, value='${entry.value}'${entry.lostFocus ? ' [LOST FOCUS]' : ''}`);
    });

    // Check final state
    const finalValue = await passwordField.inputValue();
    const finalFocus = await passwordField.evaluate(el => el === document.activeElement);
    const focusLostCount = focusLog.filter(e => e.lostFocus).length;

    console.log('\nTest results:');
    console.log('  Final value:', finalValue);
    console.log('  Final focus:', finalFocus);
    console.log('  Focus lost count:', focusLostCount);

    // Test passes if no focus was lost during typing
    expect(focusLostCount).toBe(0);
    expect(finalValue).toBe(testText);
  });

  test('test with real slideshow component', async ({ page }) => {
    console.log('Testing with real slideshow component...');
    await page.goto('http://localhost:8080/#!/slideshow');
    await page.waitForTimeout(2000);

    // Try to trigger approval dialog through component
    await page.evaluate(() => {
      const slideshowEl = document.querySelector('slideshow-viewer');
      if (slideshowEl) {
        const scope = angular.element(slideshowEl).isolateScope();
        if (scope && scope.$ctrl) {
          // Set up test state
          scope.$ctrl.sortedCases = [
            { patientName: 'TEST PATIENT 1', classification: 'Acceptable', shiftMagnitude: 1.0 },
            { patientName: 'TEST PATIENT 2', classification: 'Acceptable', shiftMagnitude: 2.0 }
          ];
          scope.$ctrl.completionData = {
            completedCount: 2,
            acceptableCount: 2,
            fullReviewCount: 0,
            completionRate: 100,
            totalTime: 20
          };
          scope.$ctrl.showCompletionSummary = true;
          scope.$apply();
          console.log('Set up completion summary');

          // After a delay, trigger approval
          setTimeout(() => {
            scope.$ctrl.approveAcceptableSessions();
            scope.$apply();
            console.log('Triggered approval dialog');
          }, 500);
        }
      }
    });

    await page.waitForTimeout(1000);

    // Look for password field
    const passwordField = page.locator('#approval-password-input');
    const isVisible = await passwordField.isVisible().catch(() => false);

    if (isVisible) {
      console.log('Real password field found!');

      // Test immediate typing
      const testPassword = 'realtest';
      for (let char of testPassword) {
        await page.keyboard.press(char);
        await page.waitForTimeout(50);
      }

      const value = await passwordField.inputValue();
      const hasFocus = await passwordField.evaluate(el => el === document.activeElement);

      console.log('Real component test:');
      console.log('  Value entered:', value);
      console.log('  Has focus:', hasFocus);
      console.log('  Success:', value === testPassword);

      expect(value).toBe(testPassword);
    } else {
      console.log('Could not trigger real approval dialog, component may need different setup');
    }
  });
});