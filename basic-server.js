const http = require('http');

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
        message: 'Basic HTTP server working!',
        path: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
    }));
});

server.listen(3002, 'localhost', () => {
    console.log('🚀 Basic HTTP server running on http://localhost:3002');
});

server.on('error', (error) => {
    console.error('❌ Server error:', error);
});