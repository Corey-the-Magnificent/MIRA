const { chromium } = require('playwright');

(async () => {
    console.log('📸 Capturing Task List Below Video Player\n');
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();

    // Setup with larger viewport to see everything
    await page.setViewportSize({ width: 1400, height: 900 });

    await page.goto('http://localhost:8080/#!/');
    await page.waitForTimeout(2000);

    // Remove overlays
    await page.evaluate(() => {
        document.querySelectorAll('iframe, [id*="overlay"]').forEach(el => el.remove());
    });

    // Start slideshow
    await page.click('button.btn-primary:has-text("Start")');
    await page.waitForURL('**/#!/slideshow');

    // Skip countdown for first video
    console.log('Skipping countdown...');
    await page.waitForSelector('.countdown-overlay', { state: 'visible' });
    await page.keyboard.press('Space');
    await page.waitForSelector('.countdown-overlay', { state: 'hidden' });
    await page.waitForTimeout(1000);

    // Remove any error overlays that appear
    await page.evaluate(() => {
        document.querySelectorAll('iframe, [id*="overlay"]').forEach(el => el.remove());
    });

    // Zoom out slightly to see more content
    await page.evaluate(() => {
        document.body.style.zoom = '0.9';
    });

    // Take full page screenshot to see task list
    await page.screenshot({
        path: 'full-interface-with-tasklist.png',
        fullPage: true
    });

    console.log('✅ Full interface screenshot saved\n');

    // Check if task list exists
    const hasTaskList = await page.$('.patient-tasklist');
    if (hasTaskList) {
        console.log('✅ Task list component found');

        // Get task list position
        const taskListInfo = await page.evaluate(() => {
            const list = document.querySelector('.patient-tasklist');
            if (list) {
                const rect = list.getBoundingClientRect();
                return {
                    visible: rect.bottom > 0 && rect.top < window.innerHeight,
                    top: rect.top,
                    height: rect.height
                };
            }
            return null;
        });

        if (taskListInfo) {
            console.log(`   Position from top: ${taskListInfo.top}px`);
            console.log(`   Height: ${taskListInfo.height}px`);
            console.log(`   Currently visible: ${taskListInfo.visible}`);
        }
    } else {
        console.log('❌ Task list not found');
    }

    await browser.close();
})();