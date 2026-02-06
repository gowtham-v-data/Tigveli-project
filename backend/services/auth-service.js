const axios = require('axios');

class AuthService {
    constructor() {
        this.apiKey = process.env.AIRTABLE_API_KEY;
        this.baseId = process.env.AIRTABLE_BASE_ID;
        this.baseUrl = `https://api.airtable.com/v0/${this.baseId}`;
        
        // Table names from environment variables
        this.tables = {
            users: process.env.AIRTABLE_USERS_TABLE || 'tblesgk0BPNJ4Cht6',
            sessions: process.env.AIRTABLE_SESSIONS_TABLE || 'Sessions'
        };
        
        this.headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        };
    }

    // ===========================================
    // USER MANAGEMENT
    // ===========================================

    async createUser(userData) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/${this.tables.users}`,
                {
                    fields: {
                        Email: userData.email,
                        Password_Hash: userData.password,
                        Name: userData.name,
                        Creditor_ID: userData.creditor_id,
                        Created_At: userData.created_at,
                        Status: 'active',
                        Last_Login: null
                    }
                },
                { headers: this.headers }
            );

            return response.data.id;
        } catch (error) {
            console.error('Error creating user:', error.response?.data || error);
            throw new Error('Failed to create user account');
        }
    }

    async getUserByEmail(email) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.users}`,
                {
                    headers: this.headers,
                    params: {
                        filterByFormula: `{Email} = '${email}'`,
                        maxRecords: 1
                    }
                }
            );

            if (response.data.records.length === 0) {
                return null;
            }

            const record = response.data.records[0];
            return {
                id: record.id,
                email: record.fields.Email,
                password: record.fields.Password_Hash,
                name: record.fields.Name,
                creditor_id: record.fields.Creditor_ID,
                status: record.fields.Status,
                created_at: record.fields.Created_At,
                last_login: record.fields.Last_Login
            };
        } catch (error) {
            console.error('Error fetching user by email:', error.response?.data || error);
            throw new Error('Failed to fetch user data');
        }
    }

    async getUserById(userId) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.users}/${userId}`,
                { headers: this.headers }
            );

            const record = response.data;
            return {
                id: record.id,
                email: record.fields.Email,
                name: record.fields.Name,
                creditor_id: record.fields.Creditor_ID,
                status: record.fields.Status,
                created_at: record.fields.Created_At,
                last_login: record.fields.Last_Login
            };
        } catch (error) {
            console.error('Error fetching user by ID:', error.response?.data || error);
            throw new Error('Failed to fetch user data');
        }
    }

    async updateUserLastLogin(userId) {
        try {
            await axios.patch(
                `${this.baseUrl}/${this.tables.users}/${userId}`,
                {
                    fields: {
                        Last_Login: new Date().toISOString()
                    }
                },
                { headers: this.headers }
            );
            return true;
        } catch (error) {
            console.error('Error updating last login:', error.response?.data || error);
            // Don't throw error for login timestamp update failures
            return false;
        }
    }

    async updateUserPassword(userId, newPasswordHash) {
        try {
            await axios.patch(
                `${this.baseUrl}/${this.tables.users}/${userId}`,
                {
                    fields: {
                        Password_Hash: newPasswordHash,
                        Updated_At: new Date().toISOString()
                    }
                },
                { headers: this.headers }
            );
            return true;
        } catch (error) {
            console.error('Error updating password:', error.response?.data || error);
            throw new Error('Failed to update password');
        }
    }

    async deactivateUser(userId) {
        try {
            await axios.patch(
                `${this.baseUrl}/${this.tables.users}/${userId}`,
                {
                    fields: {
                        Status: 'inactive',
                        Updated_At: new Date().toISOString()
                    }
                },
                { headers: this.headers }
            );
            return true;
        } catch (error) {
            console.error('Error deactivating user:', error.response?.data || error);
            throw new Error('Failed to deactivate user');
        }
    }

    // ===========================================
    // SESSION MANAGEMENT
    // ===========================================

    async createSession(userId, creditorId, sessionData = {}) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/${this.tables.sessions}`,
                {
                    fields: {
                        User_ID: userId,
                        Creditor_ID: creditorId,
                        Session_Token: sessionData.token || this.generateSessionToken(),
                        Created_At: new Date().toISOString(),
                        Expires_At: sessionData.expiresAt || this.getSessionExpiry(),
                        IP_Address: sessionData.ipAddress || 'unknown',
                        User_Agent: sessionData.userAgent || 'unknown',
                        Status: 'active'
                    }
                },
                { headers: this.headers }
            );

            return response.data.id;
        } catch (error) {
            console.error('Error creating session:', error.response?.data || error);
            // Don't throw error for session logging failures
            return null;
        }
    }

    async invalidateSession(sessionId) {
        try {
            await axios.patch(
                `${this.baseUrl}/${this.tables.sessions}/${sessionId}`,
                {
                    fields: {
                        Status: 'expired',
                        Ended_At: new Date().toISOString()
                    }
                },
                { headers: this.headers }
            );
            return true;
        } catch (error) {
            console.error('Error invalidating session:', error.response?.data || error);
            return false;
        }
    }

    // ===========================================
    // UTILITY METHODS
    // ===========================================

    generateSessionToken() {
        return require('crypto').randomBytes(32).toString('hex');
    }

    getSessionExpiry() {
        const expiryDate = new Date();
        expiryDate.setHours(expiryDate.getHours() + 24); // 24 hour expiry
        return expiryDate.toISOString();
    }

    async validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async checkEmailExists(email) {
        try {
            const user = await this.getUserByEmail(email);
            return user !== null;
        } catch (error) {
            console.error('Error checking email existence:', error);
            return false;
        }
    }
}

module.exports = AuthService;