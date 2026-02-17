/**
 * Simple MOT History API Test
 */

const https = require('https');

const MOT_API_KEY = '3w2l90ableah2adO3uEhT95J0zWVWMqd38YS5Yze';
const registration = 'BD51SMR'; // Test registration

const options = {
    hostname: 'beta.check-mot.service.gov.uk',
    path: `/trade/vehicles/mot-tests?registration=${registration}`,
    method: 'GET',
    headers: {
        'Accept': 'application/json',
        'x-api-key': MOT_API_KEY,
    }
};

console.log(`Testing MOT API for registration: ${registration}`);
console.log('Making request...\n');

const req = https.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log(`Status Code: ${res.statusCode}`);
        console.log(`Headers:`, JSON.stringify(res.headers, null, 2));
        
        if (res.statusCode === 200) {
            try {
                const vehicle = JSON.parse(data);
                const v = Array.isArray(vehicle) ? vehicle[0] : vehicle;
                
                console.log('\n✅ SUCCESS - Vehicle Found:');
                console.log(JSON.stringify(v, null, 2).substring(0, 1500));
            } catch (e) {
                console.log('❌ JSON Parse Error:', e.message);
                console.log('Raw response:', data.substring(0, 500));
            }
        } else {
            console.log('❌ API returned non-200 status');
            console.log('Response:', data.substring(0, 500));
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Request Error:', error.message);
});

req.setTimeout(10000, () => {
    console.error('❌ Request timeout');
    req.destroy();
});

req.end();
