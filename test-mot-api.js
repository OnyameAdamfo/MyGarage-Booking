/**
 * MOT History API Test Script
 * Tests the MOT API integration with real UK vehicle registrations
 */

const fetch = require('node-fetch');

const MOT_API_URL = 'https://beta.check-mot.service.gov.uk/trade/vehicles/mot-tests';
const MOT_API_KEY = '3w2l90ableah2adO3uEhT95J0zWVWMqd38YS5Yze';

// Test cases with various UK registration formats
const testRegistrations = [
    'BD51SMR',     // Older format
    'MT09HWX',     // Common format
    'SK15ZTN',     // 2015 vehicle
    'INVALID123',  // Invalid format test
];

async function testMOTHistory(registration) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing MOT History for: ${registration}`);
    console.log('='.repeat(60));

    try {
        const response = await fetch(
            `${MOT_API_URL}?registration=${registration}`,
            {
                headers: {
                    'Accept': 'application/json',
                    'x-api-key': MOT_API_KEY,
                },
            }
        );

        console.log(`\nStatus: ${response.status} ${response.statusText}`);

        if (response.ok) {
            const data = await response.json();
            const vehicle = Array.isArray(data) ? data[0] : data;

            if (!vehicle) {
                console.log('❌ No vehicle data found');
                return false;
            }

            console.log('\n✅ Vehicle Found:');
            console.log(`   Registration: ${vehicle.registration}`);
            console.log(`   Make: ${vehicle.make}`);
            console.log(`   Model: ${vehicle.model}`);
            console.log(`   Colour: ${vehicle.primaryColour || 'N/A'}`);
            console.log(`   Fuel Type: ${vehicle.fuelType || 'N/A'}`);
            console.log(`   First Used: ${vehicle.firstUsedDate || 'N/A'}`);
            console.log(`   MOT Expiry: ${vehicle.motTestExpiryDate || 'N/A'}`);

            if (vehicle.motTests && vehicle.motTests.length > 0) {
                console.log(`\n📋 MOT Test History (${vehicle.motTests.length} tests):`);
                
                vehicle.motTests.slice(0, 3).forEach((test, index) => {
                    console.log(`\n   Test ${index + 1}:`);
                    console.log(`   - Date: ${test.completedDate}`);
                    console.log(`   - Result: ${test.testResult}`);
                    console.log(`   - Mileage: ${test.odometerValue || 'N/A'} ${test.odometerUnit || ''}`);
                    
                    if (test.rfrAndComments && test.rfrAndComments.length > 0) {
                        console.log(`   - Issues/Advisories: ${test.rfrAndComments.length}`);
                        test.rfrAndComments.slice(0, 2).forEach(comment => {
                            console.log(`     • [${comment.type}] ${comment.text.substring(0, 80)}...`);
                        });
                    } else {
                        console.log(`   - Issues/Advisories: None`);
                    }
                });

                if (vehicle.motTests.length > 3) {
                    console.log(`\n   ... and ${vehicle.motTests.length - 3} more tests`);
                }
            } else {
                console.log('\n⚠️  No MOT test history available');
            }

            return true;

        } else if (response.status === 404) {
            console.log('❌ Vehicle not found (404)');
            return false;
        } else {
            const errorText = await response.text().catch(() => 'Unknown error');
            console.log(`❌ API Error (${response.status}): ${errorText.substring(0, 200)}`);
            return false;
        }

    } catch (error) {
        console.log(`❌ Exception: ${error.message}`);
        return false;
    }
}

async function runTests() {
    console.log('\n🚗 MOT HISTORY API TEST SUITE');
    console.log('Testing UK Government MOT History API Integration\n');
    console.log(`API Endpoint: ${MOT_API_URL}`);
    console.log(`API Key: ${MOT_API_KEY.substring(0, 10)}...${MOT_API_KEY.substring(MOT_API_KEY.length - 4)}`);

    const results = [];

    for (const reg of testRegistrations) {
        const result = await testMOTHistory(reg);
        results.push({ registration: reg, success: result });
        
        // Add delay between requests to respect API rate limits
        if (reg !== testRegistrations[testRegistrations.length - 1]) {
            console.log('\n⏳ Waiting 2 seconds before next test...');
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    // Summary
    console.log('\n\n' + '='.repeat(60));
    console.log('TEST SUMMARY');
    console.log('='.repeat(60));
    
    results.forEach(({ registration, success }) => {
        console.log(`${success ? '✅' : '❌'} ${registration}`);
    });

    const successCount = results.filter(r => r.success).length;
    console.log(`\nSuccess Rate: ${successCount}/${results.length} (${Math.round(successCount/results.length*100)}%)`);
}

// Run the tests
runTests().catch(error => {
    console.error('\n💥 Fatal error:', error);
    process.exit(1);
});
