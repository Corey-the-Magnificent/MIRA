const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();

    await page.goto('http://localhost:8080/#!/');
    await page.waitForTimeout(2000);

    // Check for error
    const errorBoundary = await page.$('#error-boundary');
    if (errorBoundary && await errorBoundary.isVisible()) {
        const errorText = await page.$eval('#error-boundary .error-content', el => el.textContent);
        console.log('Error found:', errorText);

        // Try to reload
        const reloadBtn = await page.$('#error-boundary button');
        if (reloadBtn) {
            await reloadBtn.click();
            console.log('Clicked reload...');
            await page.waitForTimeout(2000);
        }
    }

    // Check console errors
    page.on('console', msg => {
        if (msg.type() === 'error') {
            console.log('Console error:', msg.text());
        }
    });

    await page.reload();
    await page.waitForTimeout(2000);

    await browser.close();
})();