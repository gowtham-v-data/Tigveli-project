const express = require('express');

// Session debug middleware
function sessionDebugMiddleware(req, res, next) {
    console.log('🔍 Session Debug:', {
        method: req.method,
        url: req.url,
        sessionId: req.sessionID,
        hasSession: !!req.session,
        sessionData: req.session || 'NO SESSION',
        cookies: req.headers.cookie || 'NO COOKIES'
    });
    next();
}

module.exports = sessionDebugMiddleware;