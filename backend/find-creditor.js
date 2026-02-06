const axios = require('axios');
require('dotenv').config();

async function findCreditor204() {
    try {
        const headers = { 'Authorization': `Bearer ${process.env.AIRTABLE_API_KEY}` };
        const response = await axios.get(`https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}/${process.env.AIRTABLE_CREDITORS_TABLE}`, {
            headers,
            params: { filterByFormula: '{Creditor ID} = 204' }
        });
        
        if (response.data.records.length > 0) {
            console.log('O&B Creditor (ID 204):', JSON.stringify(response.data.records[0], null, 2));
        } else {
            console.log('No creditor found with ID 204');
        }
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}

findCreditor204();