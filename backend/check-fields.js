// Test to see actual field names in Airtable
const axios = require('axios');
require('dotenv').config();

async function checkFieldNames() {
    try {
        const headers = {
            'Authorization': `Bearer ${process.env.AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        };
        
        const baseUrl = `https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}`;
        const debtorsTable = process.env.AIRTABLE_DEBTORS_TABLE || 'tblklnfcxjnIkEuiX';
        
        console.log('🔍 Fetching first record to see field names...');
        
        const response = await axios.get(
            `${baseUrl}/${debtorsTable}`,
            {
                headers,
                params: {
                    maxRecords: 1
                }
            }
        );
        
        if (response.data.records.length > 0) {
            const firstRecord = response.data.records[0];
            console.log('📋 Available field names:');
            Object.keys(firstRecord.fields).forEach(fieldName => {
                console.log(`  - "${fieldName}"`);
            });
            
            console.log('\n📄 Full record data:');
            console.log(JSON.stringify(firstRecord.fields, null, 2));
        }
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

checkFieldNames();