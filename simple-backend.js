require('dotenv').config();
const express = require('express');

const app = express();
const PORT = 3000;

// Very minimal CORS for testing
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    next();
});

// Simple health check
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Backend is working!',
        timestamp: new Date().toISOString()
    });
});

// Test endpoint
app.get('/test', (req, res) => {
    res.json({
        message: 'Test endpoint working',
        environment: process.env.NODE_ENV,
        hasAirtableKey: !!process.env.AIRTABLE_API_KEY
    });
});

app.listen(PORT, () => {
    console.log(`✅ Simple backend running on http://localhost:${PORT}`);
    console.log(`📋 Test it: curl http://localhost:${PORT}/`);
});