const { chromium } = require('playwright');

(async () => {
    console.log('🧪 Starting MIRA Slideshow Viewer Integration Tests\n');
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    let testsPassed = 0;
    let testsFailed = 0;

    async function runTest(name, testFn) {
        console.log(`\n📋 Testing: ${name}`);
        try {
            await testFn();
            console.log(`✅ ${name} - PASSED`);
            testsPassed++;
        } catch (error) {
            console.log(`❌ ${name} - FAILED`);
            console.error(`   Error: ${error.message}`);
            testsFailed++;
        }
    }

    // Navigate to the app
    await page.goto('http://localhost:8080/#!/');
    await page.waitForLoadState('networkidle');
    console.log('🌐 Application loaded\n');

    // Function to start review session
    async function startReviewSession() {
        // Click Start button from home screen
        await page.waitForSelector('button:has-text("Start")', { state: 'visible' });
        await page.click('button:has-text("Start")');
        // Wait for navigation to slideshow
        await page.waitForURL('**/#!/slideshow');
        await page.waitForTimeout(500);
    }

    // Test 1: Countdown Timer Key Interception
    await runTest('Countdown timer intercepts all keys', async () => {
        await page.goto('http://localhost:8080/#!/');
        await startReviewSession();
        await page.waitForSelector('.countdown-timer', { state: 'visible' });

        const initialCountdown = await page.textContent('.countdown-timer');
        if (initialCountdown !== '3') throw new Error('Countdown should start at 3');

        // Press up arrow during countdown
        await page.keyboard.press('ArrowUp');

        // Countdown should disappear
        await page.waitForSelector('.countdown-timer', { state: 'hidden', timeout: 1000 });

        // Check that we're on first video but no classification occurred
        const patientInfo = await page.textContent('.patient-info');
        if (!patientInfo.includes('PAT002')) throw new Error('Should be on first patient after sorting');

        // No classification feedback should appear
        const feedback = await page.$('.classification-feedback');
        if (feedback) throw new Error('No classification should have occurred during countdown');
    });

    // Test 2: Double-press Classification
    await runTest('Double-press confirmation for classifications', async () => {
        await page.goto('http://localhost:8080/#!/');
        await startReviewSession();
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });
        await page.waitForTimeout(500);

        // First press - should show confirmation
        await page.keyboard.press('ArrowUp');
        await page.waitForSelector('.classification-confirmation', { state: 'visible', timeout: 2000 });

        const confirmText = await page.textContent('.classification-confirmation');
        if (!confirmText.includes('Press ↑ again')) throw new Error('Should show confirmation prompt');

        // Second press - should classify
        await page.keyboard.press('ArrowUp');
        await page.waitForSelector('.classification-feedback', { state: 'visible', timeout: 2000 });

        const feedback = await page.textContent('.classification-feedback');
        if (!feedback.includes('Acceptable')) throw new Error('Should show Acceptable classification');
    });

    // Test 3: Complete Three-Case Workflow
    await runTest('Complete workflow with metrics', async () => {
        await page.goto('http://localhost:8080/#!/');
        await startReviewSession();
        const startTime = Date.now();

        // Process 3 cases
        for (let i = 0; i < 3; i++) {
            // Skip countdown
            await page.waitForSelector('.countdown-timer', { state: 'visible', timeout: 5000 });
            await page.keyboard.press('Enter');
            await page.waitForSelector('.countdown-timer', { state: 'hidden', timeout: 2000 });
            await page.waitForTimeout(500);

            // Classify
            if (i === 0) {
                await page.keyboard.press('ArrowUp');
                await page.waitForTimeout(500);
                await page.keyboard.press('ArrowUp'); // Confirm
            } else {
                await page.keyboard.press('ArrowDown');
                await page.waitForTimeout(500);
                await page.keyboard.press('ArrowDown'); // Confirm
            }

            await page.waitForTimeout(1500);
        }

        // Should see summary
        await page.waitForSelector('.summary-content', { state: 'visible', timeout: 5000 });

        // Check metrics
        const metrics = await page.evaluate(() => {
            const items = document.querySelectorAll('.summary-item');
            return {
                cases: items[0]?.querySelector('.summary-number')?.textContent,
                acceptable: items[1]?.querySelector('.summary-number')?.textContent,
                fullReview: items[2]?.querySelector('.summary-number')?.textContent
            };
        });

        if (metrics.cases !== '3') throw new Error(`Cases should be 3, got ${metrics.cases}`);
        if (metrics.acceptable !== '1') throw new Error(`Acceptable should be 1, got ${metrics.acceptable}`);
        if (metrics.fullReview !== '2') throw new Error(`Full Review should be 2, got ${metrics.fullReview}`);

        const elapsed = (Date.now() - startTime) / 1000;
        console.log(`   Session completed in ${elapsed.toFixed(1)}s`);
    });

    // Test 4: Annotation System
    await runTest('Annotation system', async () => {
        await page.goto('http://localhost:8080/#!/');
        await startReviewSession();
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });
        await page.waitForTimeout(500);

        // Press 'a' to start annotation
        await page.keyboard.press('a');
        await page.waitForSelector('.annotation-modal', { state: 'visible', timeout: 2000 });

        // Type annotation
        await page.fill('textarea', 'Test annotation');

        // Save with Ctrl+Enter
        await page.keyboard.down('Control');
        await page.keyboard.press('Enter');
        await page.keyboard.up('Control');

        // Modal should close
        await page.waitForSelector('.annotation-modal', { state: 'hidden', timeout: 2000 });
    });

    // Test 5: Navigation Dialog
    await runTest('Navigation dialog with Escape', async () => {
        await page.goto('http://localhost:8080/#!/');
        await startReviewSession();
        await page.waitForSelector('.countdown-timer', { state: 'visible' });
        await page.keyboard.press('Space');
        await page.waitForSelector('.countdown-timer', { state: 'hidden' });
        await page.waitForTimeout(500);

        // Open navigation dialog
        await page.keyboard.press('Escape');
        await page.waitForSelector('.navigation-dialog', { state: 'visible', timeout: 2000 });

        // Check buttons exist
        const undoBtn = await page.$('button:has-text("Undo Last Classification")');
        const restartBtn = await page.$('button:has-text("Restart Current Case")');
        const exitBtn = await page.$('button:has-text("Exit Review Session")');

        if (!undoBtn || !restartBtn || !exitBtn) {
            throw new Error('Navigation dialog missing expected buttons');
        }

        // Close dialog
        await page.keyboard.press('Escape');
        await page.waitForSelector('.navigation-dialog', { state: 'hidden', timeout: 2000 });
    });

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST RESULTS:');
    console.log(`   ✅ Passed: ${testsPassed}`);
    console.log(`   ❌ Failed: ${testsFailed}`);
    console.log(`   📈 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);
    console.log('='.repeat(60));

    await browser.close();
    process.exit(testsFailed > 0 ? 1 : 0);
})();