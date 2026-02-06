const axios = require('axios');

class AirtableService {
    constructor() {
        this.apiKey = process.env.AIRTABLE_API_KEY;
        this.baseId = process.env.AIRTABLE_BASE_ID;
        this.baseUrl = `https://api.airtable.com/v0/${this.baseId}`;
        
        // Table names from environment variables
        this.tables = {
            creditors: process.env.AIRTABLE_CREDITORS_TABLE || 'tblvNnGhCIC9EeXoL',
            users: process.env.AIRTABLE_USERS_TABLE || 'tblesgk0BPNJ4Cht6',
            debtors: process.env.AIRTABLE_DEBTORS_TABLE || 'tblklnfcxjnIkEuiX',
            sessions: process.env.AIRTABLE_SESSIONS_TABLE || 'Sessions'
        };
        
        if (!this.apiKey || !this.baseId) {
            throw new Error('Missing Airtable configuration. Set AIRTABLE_API_KEY and AIRTABLE_BASE_ID environment variables.');
        }

        this.headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        };
    }

    // ===========================================
    // CREDITOR MANAGEMENT
    // ===========================================

    async createCreditor(creditorData) {
        try {
            console.log('🔨 Creating new creditor:', creditorData);
            
            const { email, creditorName, firstName, lastName, name } = creditorData;
            
            if (!email) {
                throw new Error('Email is required');
            }

            // Generate a unique creditor ID (simple timestamp-based for now)
            const creditorId = Date.now() % 10000; // Keep it within 4 digits
            
            // Build fields object based on your Airtable structure
            const fields = {
                "Email": email
                // Note: Creditor ID is computed/auto-generated field, don't set it
            };
            
            // Add name fields based on what we have
            if (firstName) fields["First Name"] = firstName;
            if (lastName) fields["Last Name"] = lastName;
            if (creditorName) fields["Creditor Name"] = creditorName;
            if (name) fields["Creditor Name"] = name;
            
            // If no creditor name provided, build it from first/last name or email
            if (!fields["Creditor Name"]) {
                if (firstName || lastName) {
                    fields["Creditor Name"] = `${firstName || ''} ${lastName || ''}`.trim();
                } else {
                    fields["Creditor Name"] = email.split('@')[0];
                }
            }
            
            console.log('📝 Creating creditor with fields:', fields);
            
            const response = await axios.post(
                `${this.baseUrl}/${this.tables.creditors}`,
                { "fields": fields },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data && response.data.id) {
                console.log('✅ Creditor created successfully:', response.data.id);
                
                return {
                    id: response.data.id,
                    creditorName: response.data.fields["Creditor Name"],
                    email: response.data.fields.Email,
                    creditorId: response.data.fields["Creditor ID"],
                    firstName: response.data.fields["First Name"],
                    lastName: response.data.fields["Last Name"]
                };
            } else {
                throw new Error('Failed to create creditor record');
            }
        } catch (error) {
            console.error('❌ Error creating creditor:', error.response?.data || error);
            throw new Error('Failed to create creditor in Airtable');
        }
    }

    async getCreditor(creditorId) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.creditors}/${creditorId}`,
                { headers: this.headers }
            );

            return {
                id: response.data.id,
                name: response.data.fields["Creditor Name"],
                email: response.data.fields.Email,
                phone: response.data.fields.Phone
            };
        } catch (error) {
            console.error('Error fetching creditor:', error.response?.data || error);
            throw new Error('Failed to fetch creditor data');
        }
    }

    async getCreditorByEmail(email) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.creditors}`,
                {
                    headers: this.headers,
                    params: {
                        filterByFormula: `{Email} = "${email}"`,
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
                name: record.fields["Creditor Name"],
                email: record.fields.Email,
                phone: record.fields.Phone,
                creditorId: record.fields["Creditor ID"] // This is the numeric ID used for filtering debtors
            };
        } catch (error) {
            console.error('Error fetching creditor by email:', error.response?.data || error);
            throw new Error('Failed to fetch creditor data');
        }
    }

    // ===========================================
    // DASHBOARD DATA
    // ===========================================

    async getDashboardData(creditorRecordId) {
        try {
            console.log('🎯 Dashboard: Getting creditor numeric ID for record:', creditorRecordId);
            
            // First get the creditor record to find the numeric creditor ID
            const creditorRecord = await this.getCreditor(creditorRecordId);
            console.log('📝 Creditor record:', creditorRecord);
            
            // Get the numeric creditor ID from the creditor record
            const creditorResponse = await axios.get(
                `${this.baseUrl}/${this.tables.creditors}/${creditorRecordId}`,
                { headers: this.headers }
            );
            
            const numericCreditorId = creditorResponse.data.fields["Creditor ID"];
            console.log('🔢 Numeric creditor ID:', numericCreditorId);
            
            // Fetch debtors data using the numeric creditor ID
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.debtors}`,
                {
                    headers: this.headers,
                    params: {
                        filterByFormula: `FIND("${numericCreditorId}", ARRAYJOIN({Creditor ID (from Parent Creditor)}, ",")) > 0`,
                        maxRecords: 100
                    }
                }
            );

            const debtors = response.data.records;
            console.log('📊 Found', debtors.length, 'debtors for creditor ID', numericCreditorId);

            // Calculate dashboard metrics using actual field names
            const totalDebtors = debtors.length;
            let totalUnpaidAmount = 0;
            let totalPaidAmount = 0;
            let paidDebtors = 0;
            let unpaidDebtors = 0;
            const statusBreakdown = {};

            debtors.forEach(record => {
                const fields = record.fields;
                const debtSum = parseFloat(fields['Debt Sum']) || 0;
                const debtStatus = fields['Debt_Status'] || fields['Call_Status'] || 'Unknown';
                
                // Track status breakdown
                statusBreakdown[debtStatus] = (statusBreakdown[debtStatus] || 0) + 1;
                
                // Calculate paid vs unpaid based on status
                if (debtStatus.toLowerCase().includes('paid') || 
                    debtStatus.toLowerCase().includes('שולם') ||
                    fields['Call_Status'] === 'completed') {
                    paidDebtors++;
                    totalPaidAmount += debtSum;
                } else {
                    unpaidDebtors++;
                    totalUnpaidAmount += debtSum;
                }
            });

            // Get recent activity (last 5 debtors)
            const recentActivity = debtors.slice(0, 5).map(record => ({
                id: record.id,
                debtor_name: record.fields['Debtor_Name'] || 'Unknown',
                email: record.fields['Debtor mail'] || '',
                amount: parseFloat(record.fields['Debt Sum']) || 0,
                status: record.fields['Debt_Status'] || record.fields['Call_Status'] || 'Unknown',
                created_at: record.fields['Created'] || record.createdTime,
                phone: record.fields['Cell_Phone'] || '',
                debt_date: record.fields['Debt_Date'] || ''
            }));

            const paymentRate = totalDebtors > 0 ? Math.round((paidDebtors / totalDebtors) * 100) : 0;

            return {
                summary: {
                    totalDebtors,
                    paidDebtors,
                    unpaidDebtors,
                    totalUnpaidAmount,
                    totalPaidAmount,
                    paymentRate
                },
                statusBreakdown,
                recentActivity,
                lastUpdated: new Date().toISOString(),
                creditorId: creditorRecordId,
                numericCreditorId: numericCreditorId,
                message: `✅ Real data for creditor ID ${numericCreditorId} loaded successfully!`
            };

        } catch (error) {
            console.error('Error fetching dashboard data:', error.response?.data || error);
            
            // Fallback to empty data for this creditor
            return {
                summary: {
                    totalDebtors: 0,
                    paidDebtors: 0,
                    unpaidDebtors: 0,
                    totalUnpaidAmount: 0,
                    totalPaidAmount: 0,
                    paymentRate: 0
                },
                statusBreakdown: {},
                recentActivity: [],
                lastUpdated: new Date().toISOString(),
                creditorId: creditorRecordId,
                message: '⚠️ No debtors found for this creditor',
                error: error.message
            };
        }
    }

    // ===========================================
    // DEBTORS MANAGEMENT
    // ===========================================

    async getDebtors(creditorId, options = {}) {
        try {
            const { page = 1, limit = 50, status, search } = options;
            
            // Build filter formula to restrict to specific creditor
            let filterFormula = `{Creditor_ID} = '${creditorId}'`;
            
            // Add additional filters if specified
            if (status) {
                filterFormula += ` AND {Status} = '${status}'`;
            }
            
            if (search) {
                filterFormula += ` AND OR(SEARCH('${search}', {Debtor_Name}) > 0, SEARCH('${search}', {Email}) > 0, SEARCH('${search}', {Phone}) > 0)`;
            }

            const params = {
                filterByFormula: filterFormula,
                pageSize: Math.min(limit, 100) // Airtable max is 100
                // Removed sort to avoid field name issues
            };

            const response = await axios.get(
                `${this.baseUrl}/${this.tables.debtors}`,
                { 
                    headers: this.headers,
                    params
                }
            );

            const debtors = response.data.records.map(record => ({
                id: record.id,
                debtor_name: record.fields["Debtor Name"] || record.fields["Name"] || 'Unknown',
                email: record.fields.Email || '',
                phone: record.fields.Phone || '',
                amount: record.fields.Amount || 0,
                status: record.fields.Status || 'Pending',
                // Use available fields or defaults
                created_at: record.createdTime,
                notes: record.fields.Notes || '',
                creditor_id: record.fields["Creditor ID"] || record.fields.Creditor_ID
            }));

            return {
                debtors,
                pagination: {
                    page,
                    limit,
                    total: debtors.length,
                    hasMore: response.data.offset ? true : false,
                    offset: response.data.offset
                }
            };

        } catch (error) {
            console.error('Error fetching debtors:', error.response?.data || error);
            throw new Error('Failed to fetch debtors data');
        }
    }

    async createDebtor(creditorId, debtorData) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/${this.tables.debtors}`,
                {
                    fields: {
                        Creditor_ID: creditorId,
                        Debtor_Name: debtorData.debtor_name,
                        Email: debtorData.email,
                        Phone: debtorData.phone,
                        Amount: debtorData.amount,
                        Status: debtorData.status || 'Pending',
                        Created_At: new Date().toISOString(),
                        Notes: debtorData.notes || ''
                    }
                },
                { headers: this.headers }
            );

            return response.data.id;
        } catch (error) {
            console.error('Error creating debtor:', error.response?.data || error);
            throw new Error('Failed to create debtor record');
        }
    }

    async updateDebtor(creditorId, debtorId, updateData) {
        try {
            // First verify this debtor belongs to the creditor
            const debtor = await axios.get(
                `${this.baseUrl}/${this.tables.debtors}/${debtorId}`,
                { headers: this.headers }
            );

            if (debtor.data.fields.Creditor_ID !== creditorId) {
                throw new Error('Unauthorized: Debtor does not belong to this creditor');
            }

            // Update the debtor
            const response = await axios.patch(
                `${this.baseUrl}/${this.tables.debtors}/${debtorId}`,
                {
                    fields: {
                        ...updateData,
                        Last_Updated: new Date().toISOString()
                    }
                },
                { headers: this.headers }
            );

            return response.data.id;
        } catch (error) {
            console.error('Error updating debtor:', error.response?.data || error);
            throw new Error('Failed to update debtor record');
        }
    }

    async deleteDebtor(creditorId, debtorId) {
        try {
            // First verify this debtor belongs to the creditor
            const debtor = await axios.get(
                `${this.baseUrl}/${this.tables.debtors}/${debtorId}`,
                { headers: this.headers }
            );

            if (debtor.data.fields.Creditor_ID !== creditorId) {
                throw new Error('Unauthorized: Debtor does not belong to this creditor');
            }

            // Delete the debtor
            await axios.delete(
                `${this.baseUrl}/${this.tables.debtors}/${debtorId}`,
                { headers: this.headers }
            );

            return true;
        } catch (error) {
            console.error('Error deleting debtor:', error.response?.data || error);
            throw new Error('Failed to delete debtor record');
        }
    }

    // ===========================================
    // UTILITY METHODS
    // ===========================================

    async testConnection() {
        try {
            const response = await axios.get(
                `${this.baseUrl}/${this.tables.creditors}?maxRecords=1`,
                { headers: this.headers }
            );
            return true;
        } catch (error) {
            console.error('Airtable connection test failed:', error.response?.data || error);
            return false;
        }
    }

}

module.exports = AirtableService;