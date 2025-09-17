const express = require('express');
const path = require('path');
const app = express();
const PORT = 8080;

// Serve static files from current directory
app.use(express.static(__dirname));

// Serve video files
app.use('/videos', express.static(path.join(__dirname, 'videos')));

// Default route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'working-demo.html'));
});

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                  MIRA Development Server                    ║
╚════════════════════════════════════════════════════════════╝

Server running at: http://localhost:${PORT}

Your working demo is available at: http://localhost:${PORT}/working-demo.html

Press Ctrl+C to stop the server.
    `);
});