/**
 * Comprehensive Integration Test for MIRA Slideshow Viewer
 * Tests all critical functionality including countdown timer, classifications, and metrics
 */

const { test, expect } = require('@playwright/test');

test.describe('MIRA Slideshow Viewer - Full Workflow', () => {
    let page;

    test.beforeEach(async ({ browser }) => {
        page = await browser.newPage();
        await page.goto('http://localhost:8080');
        await page.waitForLoadState('networkidle');
    });

    test.afterEach(async () => {
        await page.close();
    });

    test('Countdown timer intercepts all keys and prevents classifications', async () => {
        console.log('Testing countdown timer key interception...');

        // Wait for countdown timer to appear
        await page.waitForSelector('.countdown-timer', { state: 'visible' });

        // Get initial countdown value
        const initialCountdown = await page.textContent('.countdown-timer');
        expect(initialCountdown).toBe('3');

        // Test that arrow keys skip countdown but don't classify
        await page.keyboard.press('ArrowUp');

        // Verify countdown disappeared
        await page.waitForSelector('.countdown-timer', { state: 'hidden', timeout: 500 });

        // Verify we're on the first video
        const patientInfo = await page.textContent('.patient-info');
        expect(patientInfo).toContain('PAT002'); // First case after sorting by magnitude

        // Verify no classification occurred
        const classificationStatus = await page.$('.classification-status');
        expect(classificationStatus).toBeNull();

        console.log('✅ Countdown timer correctly intercepts keys');
    });

    test('Classification workflow with up and down arrows', async () => {
        console.log('Testing classification workflow...');

        // Skip countdown
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // Wait for video to be ready
        await page.waitForTimeout(500);

        // Classify first case as Acceptable (up arrow)
        await page.keyboard.press('ArrowUp');

        // Wait for classification feedback
        await page.waitForSelector('.classification-feedback', { state: 'visible' });
        const feedback1 = await page.textContent('.classification-feedback');
        expect(feedback1).toContain('Acceptable');

        // Wait for next case to load
        await page.waitForTimeout(1000);

        // Skip countdown for second video
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // Classify second case as Full Review (down arrow)
        await page.keyboard.press('ArrowDown');

        // Wait for classification feedback
        await page.waitForSelector('.classification-feedback', { state: 'visible' });
        const feedback2 = await page.textContent('.classification-feedback');
        expect(feedback2).toContain('Full Review');

        console.log('✅ Classification workflow working correctly');
    });

    test('Double-press confirmation for classifications', async () => {
        console.log('Testing double-press confirmation...');

        // Skip countdown
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Enter');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // First press of up arrow - should show confirmation
        await page.keyboard.press('ArrowUp');
        await page.waitForSelector('.classification-confirmation', { state: 'visible' });

        const confirmationText = await page.textContent('.classification-confirmation');
        expect(confirmationText).toContain('Press ↑ again to confirm Acceptable');

        // Second press within 2 seconds - should classify
        await page.keyboard.press('ArrowUp');
        await page.waitForSelector('.classification-feedback', { state: 'visible' });

        console.log('✅ Double-press confirmation working correctly');
    });

    test('Session metrics calculation on summary page', async () => {
        console.log('Testing session metrics...');

        const startTime = Date.now();

        // Process all three test cases
        for (let i = 0; i < 3; i++) {
            // Skip countdown
            await page.waitForSelector('.countdown-timer', { state: 'visible' });
            await page.keyboard.press('Space');
            await page.waitForSelector('.countdown-timer', { state: 'hidden' });

            // Classify case
            if (i === 0) {
                await page.keyboard.press('ArrowUp'); // Acceptable
                await page.keyboard.press('ArrowUp'); // Confirm
            } else {
                await page.keyboard.press('ArrowDown'); // Full Review
                await page.keyboard.press('ArrowDown'); // Confirm
            }

            // Wait for next case or summary
            await page.waitForTimeout(1000);
        }

        // Wait for summary page
        await page.waitForSelector('.summary-content', { state: 'visible' });

        // Check metrics
        const casesReviewed = await page.textContent('.summary-item:nth-child(1) .summary-number');
        expect(casesReviewed).toBe('3');

        const acceptableCount = await page.textContent('.summary-item:nth-child(2) .summary-number');
        expect(acceptableCount).toBe('1');

        const fullReviewCount = await page.textContent('.summary-item:nth-child(3) .summary-number');
        expect(fullReviewCount).toBe('2');

        // Check review time is reasonable
        const reviewTime = await page.textContent('.summary-item:nth-child(4) .summary-number');
        const timeValue = parseFloat(reviewTime.replace('s', ''));
        const elapsedTime = (Date.now() - startTime) / 1000;

        expect(timeValue).toBeGreaterThan(0);
        expect(timeValue).toBeLessThanOrEqual(elapsedTime + 1); // Allow 1 second margin

        console.log('✅ Session metrics calculated correctly');
        console.log(`   Cases Reviewed: ${casesReviewed}`);
        console.log(`   Acceptable: ${acceptableCount}`);
        console.log(`   Full Review: ${fullReviewCount}`);
        console.log(`   Review Time: ${reviewTime}`);
    });

    test('Annotation system during video playback', async () => {
        console.log('Testing annotation system...');

        // Skip countdown
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // Start annotation with 'a' key
        await page.keyboard.press('a');
        await page.waitForSelector('.annotation-modal', { state: 'visible' });

        // Type annotation
        await page.fill('textarea', 'Test annotation for shift verification');

        // Save with Ctrl+Enter
        await page.keyboard.down('Control');
        await page.keyboard.press('Enter');
        await page.keyboard.up('Control');

        // Verify annotation saved and modal closed
        await page.waitForSelector('.annotation-modal', { state: 'hidden' });

        console.log('✅ Annotation system working correctly');
    });

    test('Navigation dialog with Escape key', async () => {
        console.log('Testing navigation dialog...');

        // Skip countdown
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // Open navigation dialog
        await page.keyboard.press('Escape');
        await page.waitForSelector('.navigation-dialog', { state: 'visible' });

        // Check navigation options
        const undoButton = await page.$('button:has-text("Undo Last Classification")');
        const restartButton = await page.$('button:has-text("Restart Current Case")');
        const exitButton = await page.$('button:has-text("Exit Review Session")');

        expect(undoButton).toBeTruthy();
        expect(restartButton).toBeTruthy();
        expect(exitButton).toBeTruthy();

        // Close dialog
        await page.keyboard.press('Escape');
        await page.waitForSelector('.navigation-dialog', { state: 'hidden' });

        console.log('✅ Navigation dialog working correctly');
    });

    test('Auto-classification to Full Review when video ends', async () => {
        console.log('Testing auto-classification...');

        // Skip countdown
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });

        // Get video element and set it to near end
        await page.evaluate(() => {
            const video = document.querySelector('video');
            if (video && video.duration) {
                video.currentTime = video.duration - 0.1;
                video.play();
            }
        });

        // Wait for video to end and auto-classification
        await page.waitForSelector('.classification-feedback', {
            state: 'visible',
            timeout: 5000
        });

        const feedback = await page.textContent('.classification-feedback');
        expect(feedback).toContain('Full Review');

        console.log('✅ Auto-classification to Full Review working');
    });

    test('Complete three-case workflow with mixed classifications', async () => {
        console.log('Running complete workflow test...');

        const classifications = [];
        const startTime = Date.now();

        // Process all three cases
        for (let i = 0; i < 3; i++) {
            console.log(`Processing case ${i + 1}...`);

            // Handle countdown
            await page.waitForSelector('.countdown-timer', { state: 'visible' });

            // Test different keys for skipping countdown
            const skipKeys = ['Space', 'Enter', 'ArrowRight'];
            await page.keyboard.press(skipKeys[i]);
            await page.waitForSelector('.countdown-timer', { state: 'hidden' });

            // Get patient info
            const patientInfo = await page.textContent('.patient-info');
            console.log(`   Patient: ${patientInfo}`);

            // Perform classification based on case
            if (i === 0) {
                // First case - Acceptable
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('ArrowUp'); // Confirm
                classifications.push('Acceptable');
            } else if (i === 1) {
                // Second case - Full Review with annotation
                await page.keyboard.press('a');
                await page.waitForSelector('.annotation-modal', { state: 'visible' });
                await page.fill('textarea', `Case ${i + 1} requires further review`);
                await page.keyboard.down('Control');
                await page.keyboard.press('Enter');
                await page.keyboard.up('Control');
                await page.waitForSelector('.annotation-modal', { state: 'hidden' });

                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('ArrowDown'); // Confirm
                classifications.push('Full Review');
            } else {
                // Third case - Full Review
                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('ArrowDown'); // Confirm
                classifications.push('Full Review');
            }

            // Wait for transition
            await page.waitForTimeout(1000);
        }

        // Verify summary page
        await page.waitForSelector('.summary-content', { state: 'visible' });

        const totalTime = (Date.now() - startTime) / 1000;
        console.log(`\n📊 Session Complete:`);
        console.log(`   Total Time: ${totalTime.toFixed(1)}s`);
        console.log(`   Classifications: ${classifications.join(', ')}`);

        // Verify final counts
        const stats = await page.evaluate(() => {
            const items = document.querySelectorAll('.summary-item');
            return {
                cases: items[0]?.querySelector('.summary-number')?.textContent,
                acceptable: items[1]?.querySelector('.summary-number')?.textContent,
                fullReview: items[2]?.querySelector('.summary-number')?.textContent,
                time: items[3]?.querySelector('.summary-number')?.textContent
            };
        });

        expect(stats.cases).toBe('3');
        expect(stats.acceptable).toBe('1');
        expect(stats.fullReview).toBe('2');

        console.log('\n✅ Complete workflow test passed!');
    });
});

console.log('Test suite ready to run with: npx playwright test test/integration/full-workflow-test.js');