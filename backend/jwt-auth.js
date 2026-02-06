const jwt = require('jsonwebtoken');

// JWT Authentication middleware
const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    console.log('🔐 JWT Auth - Token:', token ? 'Present' : 'Missing');
    
    if (!token) {
        console.log('❌ Auth failed - No token provided');
        return res.status(401).json({ 
            error: 'Authentication required',
            code: 'AUTH_REQUIRED'
        });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tigveli-jwt-secret');
        req.user = decoded;
        console.log('✅ Auth successful for creditor:', decoded.name);
        next();
    } catch (error) {
        console.log('❌ JWT verification failed:', error.message);
        return res.status(401).json({ 
            error: 'Invalid token',
            code: 'INVALID_TOKEN'
        });
    }
};

// Create JWT token
function createToken(creditor) {
    return jwt.sign(
        { 
            id: creditor.id,
            email: creditor.email,
            name: creditor.name,
            creditorId: creditor.id
        },
        process.env.JWT_SECRET || 'tigveli-jwt-secret',
        { expiresIn: '24h' }
    );
}

module.exports = { requireAuth, createToken };