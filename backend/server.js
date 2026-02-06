const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { body, validationResult } = require('express-validator');
const path = require('path');
const axios = require('axios');

// Load environment variables
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Debug: Check if environment variables are loaded
console.log('🔍 Environment variables:');
console.log('- NODE_ENV:', process.env.NODE_ENV);
console.log('- PORT:', process.env.PORT);
console.log('- AIRTABLE_API_KEY:', process.env.AIRTABLE_API_KEY ? '✅ Loaded' : '❌ Missing');
console.log('- AIRTABLE_BASE_ID:', process.env.AIRTABLE_BASE_ID);

const AirtableService = require('./services/airtable-service');
const AuthService = require('./services/auth-service');
const sessionDebug = require('./session-debug');
const { requireAuth, createToken } = require('./jwt-auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration - allow both production and development origins
const allowedOrigins = [
    process.env.FRONTEND_URL || 'https://tigveli-4765a.web.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:8081',  // Frontend server
    'http://127.0.0.1:8081',  // Frontend server alternative
    'http://127.0.0.1:5500',  // Add Live Server support
    'http://localhost:5500',  // Add localhost Live Server
    'file://' // Allow local file access for testing
];

app.use(cors({
    origin: function (origin, callback) {
        console.log('🔍 CORS checking origin:', origin, 'Type:', typeof origin);
        
        // Allow requests with no origin (like mobile apps, curl requests, or file:// protocol)
        if (!origin || origin === 'null') {
            console.log('✅ CORS allowing null/undefined origin (local file access)');
            return callback(null, true);
        }
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            console.log('✅ CORS allowing origin:', origin);
            callback(null, true);
        } else {
            console.log('🚫 CORS blocked origin:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    name: 'tigveli.sid',
    secret: process.env.SESSION_SECRET || 'tigveli-secure-session-key',
    resave: false,
    saveUninitialized: true,  // Create session even before login
    cookie: {
        secure: false,
        httpOnly: false,      // Allow JavaScript access for debugging
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'       // More permissive for localhost
    }
}));

// Initialize services
const airtableService = new AirtableService();
const authService = new AuthService();

// Input validation middleware
const validateInput = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: 'Validation failed',
                details: errors.array()
            });
        }
        next();
    };
};

// ===========================================
// HEALTH CHECK ENDPOINT
// ===========================================

// Root endpoint for health check
app.get('/', (req, res) => {
    res.json({
        status: 'healthy',
        message: 'Tigveli Backend API is running',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// ===========================================
// AUTHENTICATION ENDPOINTS
// ===========================================

// Register new creditor (creates new creditor in Airtable)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, firstName, lastName, name } = req.body;
        
        console.log('🔨 Registration attempt for email:', email);
        console.log('📝 Registration data:', { email, firstName, lastName, name });
        
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Check if creditor already exists in Airtable
        const existingCreditor = await airtableService.getCreditorByEmail(email);
        if (existingCreditor) {
            return res.status(409).json({ 
                error: 'Account with this email already exists. Please try logging in.' 
            });
        }

        // Create new creditor in Airtable
        const creditorName = name || `${firstName || ''} ${lastName || ''}`.trim() || email.split('@')[0];
        const newCreditor = await airtableService.createCreditor({
            email: email,
            creditorName: creditorName,
            firstName: firstName,
            lastName: lastName
        });

        if (!newCreditor) {
            throw new Error('Failed to create creditor record');
        }

        console.log('✅ New creditor created successfully:', newCreditor);
        
        res.json({ 
            success: true,
            message: 'Registration successful! You can now login.',
            creditor: {
                id: newCreditor.id,
                email: newCreditor.email,
                creditorName: newCreditor.creditorName
            }
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
});

// Login user (proper creditor-specific authentication)
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email } = req.body;

        console.log('Login attempt for email:', email);

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Check if creditor exists in Airtable by email
        const existingCreditor = await airtableService.getCreditorByEmail(email);
        if (!existingCreditor) {
            return res.status(404).json({ 
                error: 'No account found for this email address. Please contact support.' 
            });
        }

        // Create JWT token with the actual creditor data
        const token = createToken(existingCreditor);

        console.log('✅ JWT token created for creditor:', existingCreditor.name, 'ID:', existingCreditor.id);
        
        res.json({ 
            success: true,
            message: 'Login successful',
            token: token,
            creditor: {
                id: existingCreditor.id,
                email: existingCreditor.email,
                creditorName: existingCreditor.name,
                creditorId: existingCreditor.creditorId
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Logout user
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                error: 'Logout failed',
                code: 'LOGOUT_ERROR'
            });
        }
        res.json({
            success: true,
            message: 'Logout successful'
        });
    });
});

// Get current user
app.get('/api/auth/me', requireAuth, async (req, res) => {
    try {
        // Get creditor data from JWT token
        const creditor = await airtableService.getCreditor(req.user.id);
        if (!creditor) {
            return res.status(404).json({
                error: 'Creditor not found',
                code: 'CREDITOR_NOT_FOUND'
            });
        }

        res.json({
            user: {
                id: creditor.id,
                email: creditor.email,
                name: creditor.name,
                creditor_id: creditor.id
            }
        });
    } catch (error) {
        console.error('Get creditor error:', error);
        res.status(500).json({
            error: 'Failed to get creditor',
            code: 'GET_CREDITOR_ERROR'
        });
    }
});

// ===========================================
// DASHBOARD ENDPOINTS
// ===========================================

// Check if email exists as creditor and get creditor ID
app.post('/api/dashboard/creditor-check', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                error: 'Email is required',
                code: 'MISSING_EMAIL'
            });
        }
        
        // Check if email exists in creditors table
        const creditor = await airtableService.getCreditorByEmail(email);
        
        if (!creditor) {
            return res.status(404).json({
                error: 'Email not found as creditor',
                code: 'CREDITOR_NOT_FOUND'
            });
        }
        
        res.json({
            success: true,
            creditorId: creditor.id,
            name: creditor.name,
            company: creditor.company
        });
        
    } catch (error) {
        console.error('Creditor check error:', error);
        res.status(500).json({
            error: 'Internal server error',
            code: 'INTERNAL_ERROR'
        });
    }
});

// Get dashboard overview data
app.get('/api/dashboard/overview', requireAuth, async (req, res) => {
    try {
        const creditorId = req.user.creditorId;
        console.log('📊 Fetching dashboard data for creditorId:', creditorId);
        
        // Fetch dashboard data filtered by creditor_id
        const dashboardData = await airtableService.getDashboardData(creditorId);
        console.log('✅ Dashboard data retrieved:', JSON.stringify(dashboardData, null, 2));
        
        res.json({
            success: true,
            data: dashboardData
        });

    } catch (error) {
        console.error('Dashboard overview error:', error);
        res.status(500).json({
            error: 'Failed to fetch dashboard data',
            code: 'DASHBOARD_ERROR'
        });
    }
});

// Get debtors list  
app.get('/api/dashboard/debtors', requireAuth, async (req, res) => {
    try {
        const creditorId = req.user.creditorId;
        const { page = 1, limit = 50, status, search } = req.query;
        
        const debtors = await airtableService.getDebtors(creditorId, {
            page: parseInt(page),
            limit: parseInt(limit),
            status,
            search
        });
        
        res.json({
            success: true,
            data: debtors
        });

    } catch (error) {
        console.error('Get debtors error:', error);
        res.status(500).json({
            error: 'Failed to fetch debtors',
            code: 'DEBTORS_ERROR'
        });
    }
});

// Get all creditors (for admin view)
app.get('/api/data/creditors', requireAuth, async (req, res) => {
    try {
        const { search, limit = 50 } = req.query;
        
        let filterFormula = '';
        if (search) {
            filterFormula = `OR(SEARCH(UPPER("${search}"), UPPER({Creditor Name})), SEARCH(UPPER("${search}"), UPPER({Email})))`;
        }

        const params = {
            maxRecords: parseInt(limit),
            sort: [{ field: 'Created', direction: 'desc' }]
        };
        
        if (filterFormula) {
            params.filterByFormula = filterFormula;
        }

        const response = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.creditors}`,
            { 
                headers: airtableService.headers,
                params
            }
        );

        const creditors = response.data.records.map(record => ({
            id: record.id,
            creditorId: record.fields["Creditor ID"],
            name: record.fields["Creditor Name"],
            firstName: record.fields["First Name"],
            lastName: record.fields["Last Name"],
            email: record.fields.Email,
            created: record.fields.Created || record.createdTime
        }));

        res.json({
            success: true,
            data: creditors,
            total: creditors.length
        });

    } catch (error) {
        console.error('Get creditors error:', error);
        res.status(500).json({
            error: 'Failed to fetch creditors',
            code: 'CREDITORS_ERROR'
        });
    }
});

// Get all debtors for current creditor with enhanced filtering
app.get('/api/data/debtors-full', requireAuth, async (req, res) => {
    try {
        const creditorRecordId = req.user.creditorId;
        const { search, status, limit = 100, sortBy = 'created', sortOrder = 'desc' } = req.query;
        
        // First get the creditor record to find the numeric creditor ID
        const creditorResponse = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.creditors}/${creditorRecordId}`,
            { headers: airtableService.headers }
        );
        
        const numericCreditorId = creditorResponse.data.fields["Creditor ID"];
        
        // Build filter formula for this creditor's debtors
        let filterFormula = `FIND("${numericCreditorId}", ARRAYJOIN({Creditor ID (from Parent Creditor)}, ",")) > 0`;
        
        if (status) {
            filterFormula += ` AND ({Debt_Status} = "${status}" OR {Call_Status} = "${status}")`;
        }
        
        if (search) {
            filterFormula += ` AND (SEARCH(UPPER("${search}"), UPPER({Debtor_Name})) OR SEARCH(UPPER("${search}"), UPPER({Debtor mail})) OR SEARCH("${search}", {Cell_Phone}))`;
        }

        const params = {
            filterByFormula: filterFormula,
            maxRecords: parseInt(limit)
        };

        const response = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.debtors}`,
            { 
                headers: airtableService.headers,
                params
            }
        );

        const debtors = response.data.records.map(record => ({
            id: record.id,
            debtorName: record.fields.Debtor_Name,
            email: record.fields["Debtor mail"],
            phone: record.fields.Cell_Phone,
            debtSum: record.fields["Debt Sum"],
            debtStatus: record.fields.Debt_Status || record.fields.Call_Status,
            debtDate: record.fields.Debt_Date,
            created: record.fields.Created || record.createdTime,
            creditorId: numericCreditorId
        }));

        // Sort debtors if needed
        if (sortBy === 'amount') {
            debtors.sort((a, b) => {
                const aVal = parseFloat(a.debtSum) || 0;
                const bVal = parseFloat(b.debtSum) || 0;
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
            });
        } else if (sortBy === 'name') {
            debtors.sort((a, b) => {
                const aVal = (a.debtorName || '').toLowerCase();
                const bVal = (b.debtorName || '').toLowerCase();
                return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            });
        }

        res.json({
            success: true,
            data: debtors,
            total: debtors.length,
            creditorId: numericCreditorId
        });

    } catch (error) {
        console.error('Get debtors full error:', error);
        res.status(500).json({
            error: 'Failed to fetch debtors data',
            code: 'DEBTORS_FULL_ERROR'
        });
    }
});

// Get dashboard data with creditor filtering (like Airtable dashboard)
app.get('/api/airtable/dashboard', requireAuth, async (req, res) => {
    try {
        const creditorRecordId = req.user.creditorId;
        console.log('📊 Fetching Airtable dashboard data for creditorId:', creditorRecordId);
        
        // Get the creditor record to find the numeric creditor ID
        const creditorResponse = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.creditors}/${creditorRecordId}`,
            { headers: airtableService.headers }
        );
        
        const numericCreditorId = creditorResponse.data.fields["Creditor ID"];
        const creditorName = creditorResponse.data.fields["Creditor Name"];
        
        console.log('🔢 Filtering data for creditor:', { numericCreditorId, creditorName });
        
        // Fetch all debtors for this creditor with full details
        const debtorsResponse = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.debtors}`,
            {
                headers: airtableService.headers,
                params: {
                    filterByFormula: `FIND("${numericCreditorId}", ARRAYJOIN({Creditor ID (from Parent Creditor)}, ",")) > 0`,
                    maxRecords: 1000,
                    sort: [{ field: 'Created', direction: 'desc' }]
                }
            }
        );

        const debtors = debtorsResponse.data.records.map(record => ({
            id: record.id,
            debtorName: record.fields.Debtor_Name,
            email: record.fields["Debtor mail"],
            phone: record.fields.Cell_Phone,
            debtSum: record.fields["Debt Sum"],
            debtStatus: record.fields.Debt_Status || record.fields.Call_Status,
            debtDate: record.fields.Debt_Date,
            created: record.fields.Created || record.createdTime,
            creditorId: numericCreditorId,
            rawFields: record.fields // Include all raw fields for debugging
        }));

        // Calculate analytics like Airtable dashboard
        const totalDebtors = debtors.length;
        let totalUnpaidAmount = 0;
        let totalPaidAmount = 0;
        let paidCount = 0;
        let unpaidCount = 0;
        let overdueCount = 0;
        let contactedCount = 0;
        
        const statusBreakdown = {};

        debtors.forEach(debtor => {
            const amount = parseFloat(debtor.debtSum) || 0;
            const status = (debtor.debtStatus || '').toLowerCase();
            
            // Count by status
            const displayStatus = debtor.debtStatus || 'Unknown';
            statusBreakdown[displayStatus] = (statusBreakdown[displayStatus] || 0) + 1;
            
            if (status.includes('paid') || status.includes('שולם') || status.includes('completed')) {
                paidCount++;
                totalPaidAmount += amount;
            } else if (status.includes('overdue') || status.includes('מאחר')) {
                unpaidCount++;
                totalUnpaidAmount += amount;
                overdueCount++;
            } else if (status.includes('contacted') || status.includes('נוצר קשר')) {
                unpaidCount++;
                totalUnpaidAmount += amount;
                contactedCount++;
            } else {
                unpaidCount++;
                totalUnpaidAmount += amount;
            }
        });

        const paymentRate = totalDebtors > 0 ? Math.round((paidCount / totalDebtors) * 100) : 0;
        const totalValue = totalPaidAmount + totalUnpaidAmount;
        const avgDebtAmount = totalDebtors > 0 ? totalValue / totalDebtors : 0;

        const dashboardData = {
            creditorInfo: {
                id: creditorRecordId,
                numericId: numericCreditorId,
                name: creditorName
            },
            summary: {
                totalDebtors,
                paidCount,
                unpaidCount,
                overdueCount,
                contactedCount,
                totalUnpaidAmount,
                totalPaidAmount,
                totalValue,
                paymentRate,
                avgDebtAmount
            },
            statusBreakdown,
            debtors: debtors,
            recentDebtors: debtors.slice(0, 10), // Last 10 debtors
            lastUpdated: new Date().toISOString()
        };

        console.log('✅ Dashboard data compiled:', {
            creditor: creditorName,
            totalDebtors: totalDebtors,
            totalValue: totalValue
        });

        res.json({
            success: true,
            data: dashboardData
        });

    } catch (error) {
        console.error('❌ Error fetching dashboard data:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch dashboard data',
            details: error.message
        });
    }
});

// Get filtered debtors with advanced filtering (like Airtable views)
app.get('/api/airtable/debtors', requireAuth, async (req, res) => {
    try {
        const creditorRecordId = req.user.creditorId;
        const { search, status, minAmount, maxAmount, sortBy = 'created', sortOrder = 'desc' } = req.query;
        
        // Get creditor numeric ID
        const creditorResponse = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.creditors}/${creditorRecordId}`,
            { headers: airtableService.headers }
        );
        
        const numericCreditorId = creditorResponse.data.fields["Creditor ID"];
        
        // Build filter formula
        let filterFormula = `FIND("${numericCreditorId}", ARRAYJOIN({Creditor ID (from Parent Creditor)}, ",")) > 0`;
        
        if (status) {
            filterFormula += ` AND (SEARCH("${status}", {Debt_Status}) OR SEARCH("${status}", {Call_Status}))`;
        }
        
        if (search) {
            filterFormula += ` AND (SEARCH(UPPER("${search}"), UPPER({Debtor_Name})) OR SEARCH(UPPER("${search}"), UPPER({Debtor mail})) OR SEARCH("${search}", {Cell_Phone}))`;
        }
        
        if (minAmount) {
            filterFormula += ` AND {Debt Sum} >= ${minAmount}`;
        }
        
        if (maxAmount) {
            filterFormula += ` AND {Debt Sum} <= ${maxAmount}`;
        }

        console.log('🔍 Filtering debtors with formula:', filterFormula);

        const response = await axios.get(
            `${airtableService.baseUrl}/${airtableService.tables.debtors}`,
            {
                headers: airtableService.headers,
                params: {
                    filterByFormula: filterFormula,
                    maxRecords: 500
                }
            }
        );

        const debtors = response.data.records.map(record => ({
            id: record.id,
            debtorName: record.fields.Debtor_Name,
            email: record.fields["Debtor mail"],
            phone: record.fields.Cell_Phone,
            debtSum: record.fields["Debt Sum"],
            debtStatus: record.fields.Debt_Status || record.fields.Call_Status,
            debtDate: record.fields.Debt_Date,
            created: record.fields.Created || record.createdTime,
            creditorId: numericCreditorId
        }));

        // Sort if needed
        if (sortBy && debtors.length > 0) {
            debtors.sort((a, b) => {
                let aVal, bVal;
                switch (sortBy) {
                    case 'name':
                        aVal = (a.debtorName || '').toLowerCase();
                        bVal = (b.debtorName || '').toLowerCase();
                        break;
                    case 'amount':
                        aVal = parseFloat(a.debtSum) || 0;
                        bVal = parseFloat(b.debtSum) || 0;
                        break;
                    case 'status':
                        aVal = (a.debtStatus || '').toLowerCase();
                        bVal = (b.debtStatus || '').toLowerCase();
                        break;
                    case 'created':
                    default:
                        aVal = new Date(a.created || 0);
                        bVal = new Date(b.created || 0);
                        break;
                }
                
                if (typeof aVal === 'string') {
                    return sortOrder === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
                } else {
                    return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
                }
            });
        }

        res.json({
            success: true,
            data: {
                debtors,
                total: debtors.length,
                creditorId: numericCreditorId,
                filters: { search, status, minAmount, maxAmount, sortBy, sortOrder }
            }
        });

    } catch (error) {
        console.error('Error fetching filtered debtors:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch debtors',
            details: error.message
        });
    }
});

// ===========================================
// DEBUG ENDPOINTS (for development)
// ===========================================

// Create test user and sample data
app.post('/api/debug/create-test-user', async (req, res) => {
    try {
        const testEmail = 'test@tigveli.com';
        const testPassword = 'test123';
        
        // Check if user already exists
        const existingUser = await authService.getUserByEmail(testEmail);
        if (existingUser) {
            return res.json({
                success: true,
                message: 'Test user already exists',
                email: testEmail,
                password: testPassword
            });
        }

        // Create creditor
        const creditorId = await airtableService.createCreditor({
            name: 'Test Creditor',
            email: testEmail,
            company: 'Tigveli Test Co',
            status: 'active',
            created_at: new Date().toISOString()
        });

        // Create user
        const hashedPassword = await bcrypt.hash(testPassword, 12);
        const userId = await authService.createUser({
            email: testEmail,
            password: hashedPassword,
            name: 'Test User',
            creditor_id: creditorId,
            created_at: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Test user created successfully',
            email: testEmail,
            password: testPassword,
            creditorId,
            userId
        });
        
    } catch (error) {
        console.error('Error creating test user:', error);
        res.status(500).json({
            error: 'Failed to create test user',
            details: error.message
        });
    }
});

// ===========================================
// ERROR HANDLING
// ===========================================

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        code: 'NOT_FOUND'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Global error:', error);
    res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Tigveli Backend Server running on port ${PORT}`);
    console.log(`🔗 Available at: http://localhost:${PORT}`);
    console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;