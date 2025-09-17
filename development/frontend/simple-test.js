// Simple test to verify basic functionality
console.log('Simple test loading...');

// Hide loading screen immediately
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded');

    setTimeout(function() {
        var loadingScreen = document.getElementById('loading-screen');
        console.log('Found loading screen:', loadingScreen);

        if (loadingScreen) {
            loadingScreen.style.display = 'none';
            console.log('Loading screen hidden');
        }

        // Show a simple message
        document.body.innerHTML = `
            <div style="background: #1a1a1a; color: white; padding: 20px; font-family: Arial;">
                <h1 style="color: #4a9eff;">MIRA Viewer - Basic Test</h1>
                <p>If you see this, JavaScript is working!</p>
                <p>Time: ${new Date().toLocaleTimeString()}</p>
            </div>
        `;
    }, 100);
});

console.log('Simple test script loaded');