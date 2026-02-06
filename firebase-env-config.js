// 🔧 FIREBASE ENVIRONMENT CONFIGURATION
// This file sets up environment variables for Firebase Hosting

// Function to get environment variables in Firebase Hosting
function getEnvVar(key, defaultValue = '') {
    // Try multiple sources for environment variables
    if (typeof window !== 'undefined') {
        // Browser environment
        if (window.firebaseConfig && window.firebaseConfig.env) {
            return window.firebaseConfig.env[key] || defaultValue;
        }
    }
    
    // Node.js environment (for build process)
    if (typeof process !== 'undefined' && process.env) {
        return process.env[key] || defaultValue;
    }
    
    return defaultValue;
}

// Set up Firebase config with environment variables
window.firebaseConfig = {
    env: {
        AIRTABLE_API_KEY: getEnvVar('AIRTABLE_API_KEY', 'NOT_SET'),
        AIRTABLE_BASE_ID: getEnvVar('AIRTABLE_BASE_ID', 'NOT_SET')
    },
    firebase: {
        apiKey: getEnvVar('FIREBASE_API_KEY', 'AIzaSyBqx3EtVU7Mb5rNnz8ZB8EquVAodayKQLE'),
        authDomain: getEnvVar('FIREBASE_AUTH_DOMAIN', 'tigveli-4765a.firebaseapp.com'),
        projectId: getEnvVar('FIREBASE_PROJECT_ID', 'tigveli-4765a'),
        storageBucket: getEnvVar('FIREBASE_STORAGE_BUCKET', 'tigveli-4765a.firebasestorage.app'),
        messagingSenderId: getEnvVar('FIREBASE_MESSAGING_SENDER_ID', '819543094494'),
        appId: getEnvVar('FIREBASE_APP_ID', '1:819543094494:web:1cc9ab5467fca55feebe4f'),
        measurementId: getEnvVar('FIREBASE_MEASUREMENT_ID', 'G-5K7ZR0T9PZ')
    }
};