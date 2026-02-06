// Check creditors table field structure
const axios = require('axios');
require('dotenv').config();

async function checkCreditorFields() {
    try {
        const headers = {
            'Authorization': `Bearer ${process.env.AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        };
        
        const baseUrl = `https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}`;
        const creditorsTable = process.env.AIRTABLE_CREDITORS_TABLE || 'tblvNnGhCIC9EeXoL';
        
        console.log('🔍 Fetching creditors to see field structure...');
        
        const response = await axios.get(
            `${baseUrl}/${creditorsTable}`,
            {
                headers,
                params: {
                    maxRecords: 5
                }
            }
        );
        
        console.log('📋 Creditors found:');
        response.data.records.forEach((record, index) => {
            console.log(`\n${index + 1}. Record ID: ${record.id}`);
            console.log('   Fields:', JSON.stringify(record.fields, null, 4));
        });
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

checkCreditorFields();