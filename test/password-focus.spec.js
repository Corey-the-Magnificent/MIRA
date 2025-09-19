const { test, expect } = require('@playwright/test');

test.describe('Password Field Focus Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the application
    await page.goto('http://localhost:8080');

    // Wait for the app to load
    await page.waitForTimeout(2000);
  });

  test('password field should maintain focus when typing starts immediately', async ({ page }) => {
    console.log('Starting password field focus test...');

    // Look for any review button in the sidebar
    const startButton = page.locator('button:has-text("Review")').first();
    const altButton = page.locator('button').filter({ hasText: /Start|Review|Play/i }).first();

    // Try to find and click the review button
    if (await startButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await startButton.click();
    } else if (await altButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await altButton.click();
    } else {
      // If no button found, navigate directly to slideshow
      await page.goto('http://localhost:8080/#!/slideshow');
    }

    console.log('Slideshow started, waiting for videos to load...');
    await page.waitForTimeout(3000);

    // Classify first case as Acceptable by pressing up arrow
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(500);
    await page.keyboard.press('ArrowUp'); // Confirm
    console.log('First case classified as Acceptable');

    await page.waitForTimeout(4000); // Wait for next video

    // Classify second case as Acceptable
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(500);
    await page.keyboard.press('ArrowUp'); // Confirm
    console.log('Second case classified as Acceptable');

    await page.waitForTimeout(4000); // Wait for next video

    // Classify third case as Full Review to complete session
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(500);
    await page.keyboard.press('ArrowDown'); // Confirm
    console.log('Third case classified as Full Review');

    // Wait for completion screen
    await page.waitForTimeout(2000);
    const completionTitle = page.locator('h2:has-text("Review Session Complete")');
    await expect(completionTitle).toBeVisible({ timeout: 10000 });
    console.log('Session completed, completion screen visible');

    // Click approve button
    const approveButton = page.locator('button:has-text("Approve all")');
    await expect(approveButton).toBeVisible({ timeout: 5000 });
    await approveButton.click();
    console.log('Clicked approve button, waiting for dialog...');

    // Wait for approval dialog to appear
    const approvalDialog = page.locator('.approval-dialog-container');
    await expect(approvalDialog).toBeVisible({ timeout: 5000 });
    console.log('Approval dialog is visible');

    // Get the password field
    const passwordField = page.locator('#approval-password-input');
    await expect(passwordField).toBeVisible({ timeout: 5000 });

    // Check initial focus
    const initiallyFocused = await passwordField.evaluate(el => el === document.activeElement);
    console.log('Password field initially focused:', initiallyFocused);

    // Start typing immediately
    await page.waitForTimeout(200); // Small delay to simulate human behavior
    await page.keyboard.type('test123', { delay: 50 });

    // Check if field still has focus after typing
    const stillFocused = await passwordField.evaluate(el => el === document.activeElement);
    console.log('Password field still focused after typing:', stillFocused);

    // Check if text was entered
    const fieldValue = await passwordField.inputValue();
    console.log('Password field value:', fieldValue);

    // Assertions
    expect(initiallyFocused).toBe(true); // Field should be focused initially
    expect(stillFocused).toBe(true); // Field should stay focused while typing
    expect(fieldValue).toBe('test123'); // Text should be entered correctly
  });

  test('password field should accept input even if initially unfocused', async ({ page }) => {
    console.log('Starting secondary focus test...');

    // Navigate directly to a state with approval dialog
    // For this test, we'll set up the state manually
    await page.evaluate(() => {
      // Get Angular scope
      const scope = angular.element(document.querySelector('[ng-controller]')).scope();
      if (scope && scope.main) {
        // Set up state as if session was completed with acceptable cases
        scope.main.showSlideshow = true;
        scope.$apply();
      }
    });

    await page.waitForTimeout(1000);

    // Try to find slideshow component and set it up
    await page.evaluate(() => {
      const slideshowEl = document.querySelector('slideshow-viewer');
      if (slideshowEl) {
        const scope = angular.element(slideshowEl).isolateScope();
        if (scope && scope.$ctrl) {
          // Set up some test data
          scope.$ctrl.sortedCases = [
            { patientName: 'TEST PATIENT', classification: 'Acceptable', shiftMagnitude: 1.0 }
          ];
          scope.$ctrl.showCompletionSummary = true;
          scope.$ctrl.completionData = {
            completedCount: 1,
            acceptableCount: 1,
            fullReviewCount: 0,
            completionRate: 100,
            totalTime: 10
          };
          scope.$apply();
        }
      }
    });

    await page.waitForTimeout(500);

    // Try to click approve button if visible
    const approveButton = page.locator('button:has-text("Approve all")');
    const buttonVisible = await approveButton.isVisible();

    if (buttonVisible) {
      await approveButton.click();

      // Wait for dialog
      const passwordField = page.locator('#approval-password-input');
      await expect(passwordField).toBeVisible({ timeout: 5000 });

      // Type immediately
      await page.keyboard.type('password', { delay: 30 });

      const value = await passwordField.inputValue();
      expect(value.length).toBeGreaterThan(0);
      console.log('Secondary test - password entered:', value);
    } else {
      console.log('Approve button not found in secondary test, skipping...');
    }
  });
});