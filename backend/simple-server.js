const express = require('express');
const cors = require('cors');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '.env') });

const AirtableService = require('./services/airtable-service');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
    origin: true, // Allow all origins for testing
    credentials: true
}));
app.use(express.json());

// Test endpoint
app.get('/', (req, res) => {
    res.json({ message: 'Backend server is running!', timestamp: new Date().toISOString() });
});

// Registration endpoint - simplified for quick testing
app.post('/api/auth/register', async (req, res) => {
    try {
        console.log('📝 Registration request:', req.body);
        
        const { email, firstName, lastName } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }
        
        // Create creditor using our working function
        const airtableService = new AirtableService();
        
        const creditorData = {
            email: email,
            firstName: firstName || '',
            lastName: lastName || '',
            creditorName: `${firstName || ''} ${lastName || ''}`.trim() || email.split('@')[0]
        };
        
        console.log('🔨 Creating creditor with data:', creditorData);
        
        const newCreditor = await airtableService.createCreditor(creditorData);
        
        console.log('✅ Creditor created successfully:', newCreditor);
        
        res.json({
            success: true,
            message: 'Registration successful! Creditor record created.',
            creditor: newCreditor
        });
        
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({ 
            error: 'Registration failed. Please try again.',
            details: error.message 
        });
    }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Backend Server running on port ${PORT}`);
    console.log(`🔗 Available at: http://localhost:${PORT}`);
    console.log(`🧪 Test registration: POST http://localhost:${PORT}/api/auth/register`);
});

module.exports = app;