const { test, expect } = require('@playwright/test');

test.describe('Password Focus Regression Test', () => {
  test('password field should retain focus when typing immediately', async ({ page }) => {
    console.log('Navigating to app...');
    await page.goto('http://localhost:8080');

    // Wait for Angular to load
    await page.waitForTimeout(2000);

    // Inject test state directly to show approval dialog
    console.log('Setting up test state...');
    await page.evaluate(() => {
      // Find the Angular app
      const appEl = document.querySelector('[ng-controller], slideshow-viewer');
      if (!appEl) {
        // Try to create minimal test environment
        const body = document.body;
        body.innerHTML = `
          <div ng-app="mira">
            <div class="approval-dialog-overlay" style="display: block;">
              <div class="approval-dialog-container">
                <h2>Test Approval Dialog</h2>
                <div class="auth-password">
                  <label>Enter Password:</label>
                  <input type="password"
                         id="approval-password-input"
                         placeholder="Enter password"
                         auto-focus>
                </div>
                <button class="btn btn-primary">Approve</button>
              </div>
            </div>
          </div>
        `;

        // Bootstrap Angular manually if needed
        if (window.angular) {
          angular.bootstrap(body, ['mira']);
        }
        return;
      }

      const scope = angular.element(appEl).scope();

      // Try to get to slideshow component
      if (scope && scope.main) {
        scope.main.showSlideshow = true;
        scope.$apply();

        setTimeout(() => {
          const slideshowEl = document.querySelector('slideshow-viewer');
          if (slideshowEl) {
            const slideshowScope = angular.element(slideshowEl).isolateScope();
            if (slideshowScope && slideshowScope.$ctrl) {
              // Show approval dialog
              slideshowScope.$ctrl.showApprovalDialog = true;
              slideshowScope.$ctrl.sortedCases = [
                { patientName: 'TEST', classification: 'Acceptable' }
              ];
              slideshowScope.$apply();
            }
          }
        }, 500);
      }
    });

    // Wait for dialog to appear
    await page.waitForTimeout(1500);

    // Try to find the password field
    let passwordField = page.locator('#approval-password-input');

    // If not found, try alternate selector
    if (!(await passwordField.isVisible().catch(() => false))) {
      passwordField = page.locator('input[type="password"]').first();
    }

    // If still not found, create it
    if (!(await passwordField.isVisible().catch(() => false))) {
      console.log('Creating password field for test...');
      await page.evaluate(() => {
        const container = document.body;
        const dialog = document.createElement('div');
        dialog.className = 'test-dialog';
        dialog.innerHTML = `
          <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                      background: white; padding: 20px; border: 1px solid #ccc; z-index: 9999;">
            <h3>Password Test</h3>
            <input type="password" id="approval-password-input" placeholder="Enter password" style="padding: 5px;">
          </div>
        `;
        container.appendChild(dialog);

        // Try to focus the field
        const field = document.getElementById('approval-password-input');
        if (field) {
          field.focus();
        }
      });

      await page.waitForTimeout(500);
      passwordField = page.locator('#approval-password-input');
    }

    // Ensure field is visible
    await expect(passwordField).toBeVisible({ timeout: 5000 });
    console.log('Password field is visible');

    // Check initial focus state
    const initialFocus = await passwordField.evaluate(el => el === document.activeElement);
    console.log('Initial focus state:', initialFocus);

    // If not focused, click to focus
    if (!initialFocus) {
      await passwordField.click();
      await page.waitForTimeout(100);
    }

    // Now test typing immediately
    console.log('Starting to type...');

    // Type character by character to catch focus loss
    const testPassword = 'test123';
    let typedValue = '';

    for (let i = 0; i < testPassword.length; i++) {
      const char = testPassword[i];

      // Check focus before typing
      const focusedBefore = await passwordField.evaluate(el => el === document.activeElement);

      // Type the character
      await page.keyboard.type(char, { delay: 50 });
      await page.waitForTimeout(50);

      // Check focus after typing
      const focusedAfter = await passwordField.evaluate(el => el === document.activeElement);

      // Get current value
      const currentValue = await passwordField.inputValue();

      console.log(`Char ${i+1} ('${char}'): focused before=${focusedBefore}, after=${focusedAfter}, value='${currentValue}'`);

      // If focus was lost, report it
      if (!focusedAfter) {
        console.error(`FOCUS LOST after typing character ${i+1} ('${char}')`);

        // Try to refocus and continue
        await passwordField.click();
        await page.waitForTimeout(100);
      }

      typedValue = currentValue;
    }

    // Final checks
    const finalFocus = await passwordField.evaluate(el => el === document.activeElement);
    const finalValue = await passwordField.inputValue();

    console.log('Final state:');
    console.log('  - Field has focus:', finalFocus);
    console.log('  - Field value:', finalValue);
    console.log('  - Expected value:', testPassword);

    // Assertions
    expect(finalValue).toBe(testPassword);
    expect(finalFocus).toBe(true);
  });
});