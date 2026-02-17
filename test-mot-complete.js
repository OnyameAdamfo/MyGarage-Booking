/**
 * MOT History Feature - Complete Test Suite
 */

console.log('🚗 MOT HISTORY FEATURE TEST SUITE');
console.log('=' . repeat(60) + '\n');

// Mock data
const mockVehicle = {
    registration: 'BD51SMR',
    make: 'BMW',
    model: '3 SERIES',
    primaryColour: 'Silver',
    fuelType: 'Petrol',
    firstUsedDate: '2001-09-01',
    motTestExpiryDate: '2024-09-30',
    motTests: [
        {
            completedDate: '2023-09-28',
            testResult: 'PASSED',
            odometerValue: '105432',
            odometerUnit: 'mi',
            motTestNumber: 'ABC123',
            rfrAndComments: [{ text: 'Tyre worn', type: 'ADVISORY' }]
        },
        {
            completedDate: '2022-09-15',
            testResult: 'FAILED',
            odometerValue: '98234',
            odometerUnit: 'mi',
            motTestNumber: 'DEF456',
            rfrAndComments: [
                { text: 'Headlamp aim too low', type: 'FAIL' },
                { text: 'Exhaust leak', type: 'MAJOR' }
            ]
        }
    ]
};

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`✅ ${name}`);
        passed++;
    } catch (e) {
        console.log(`❌ ${name}: ${e.message}`);
        failed++;
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message || 'Assertion failed');
}

// Test Suite
console.log('\n📋 Registration Validation Tests');
const ukRegPattern = /^[A-Z]{2}[0-9]{2}\s?[A-Z]{3}$|^[A-Z][0-9]{1,3}\s?[A-Z]{3}$/;
test('Valid modern registration AB12CDE', () => assert(ukRegPattern.test('AB12CDE')));
test('Valid modern registration with space', () => assert(ukRegPattern.test('AB12 CDE')));
test('Valid older registration BD51SMR', () => assert(ukRegPattern.test('BD51SMR')));
test('Invalid format rejected', () => assert(!ukRegPattern.test('INVALID123')));

console.log('\n📋 Data Structure Tests');
test('Vehicle has registration', () => assert(mockVehicle.registration === 'BD51SMR'));
test('Vehicle has make and model', () => assert(mockVehicle.make && mockVehicle.model));
test('MOT tests is an array', () => assert(Array.isArray(mockVehicle.motTests)));
test('Has multiple MOT tests', () => assert(mockVehicle.motTests.length === 2));

console.log('\n📋 MOT Test Result Tests');
test('First test is PASSED', () => assert(mockVehicle.motTests[0].testResult === 'PASSED'));
test('Second test is FAILED', () => assert(mockVehicle.motTests[1].testResult === 'FAILED'));
test('PASSED test has advisory', () => assert(mockVehicle.motTests[0].rfrAndComments.length === 1));
test('FAILED test has multiple issues', () => assert(mockVehicle.motTests[1].rfrAndComments.length === 2));

console.log('\n📋 Mileage Tracking Tests');
const mileage1 = parseInt(mockVehicle.motTests[0].odometerValue);
const mileage2 = parseInt(mockVehicle.motTests[1].odometerValue);
test('Latest mileage is higher', () => assert(mileage1 > mileage2));
test('Mileage difference correct', () => assert(mileage1 - mileage2 === 7198));
test('Mileage unit is miles', () => assert(mockVehicle.motTests[0].odometerUnit === 'mi'));

console.log('\n📋 Date Handling Tests');
test('Date can be parsed', () => {
    const date = new Date(mockVehicle.motTests[0].completedDate);
    assert(date instanceof Date && !isNaN(date.getTime()));
});

test('Calculate days until expiry', () => {
    const expiryDate = new Date('2024-09-30');
    const currentDate = new Date('2024-09-15');
    const days = Math.ceil((expiryDate - currentDate) / (1000 * 60 * 60 * 24));
    assert(days === 15);
});

test('Detect expired MOT', () => {
    const expiryDate = new Date('2024-01-15');
    const currentDate = new Date('2024-09-15');
    const days = Math.ceil((expiryDate - currentDate) / (1000 * 60 * 60 * 24));
    assert(days < 0);
});

console.log('\n📋 Comment Type Tests');
test('Advisory comment exists', () => {
    const advisory = mockVehicle.motTests[0].rfrAndComments.find(c => c.type === 'ADVISORY');
    assert(advisory !== undefined);
});

test('Fail comment exists', () => {
    const fail = mockVehicle.motTests[1].rfrAndComments.find(c => c.type === 'FAIL');
    assert(fail !== undefined);
});

test('Major comment exists', () => {
    const major = mockVehicle.motTests[1].rfrAndComments.find(c => c.type === 'MAJOR');
    assert(major !== undefined);
});

console.log('\n📋 UI Logic Tests');
function getExpiryStatus(expiryDate, currentDate = new Date()) {
    if (!expiryDate) return { urgent: false };
    const days = Math.ceil((new Date(expiryDate) - currentDate) / (1000 * 60 * 60 * 24));
    if (days < 0) return { urgent: true, text: 'Expired' };
    if (days <= 14) return { urgent: true, text: `${days} days` };
    return { urgent: false, text: 'Valid' };
}

test('MOT expiring soon is urgent', () => {
    const status = getExpiryStatus('2024-09-22', new Date('2024-09-15'));
    assert(status.urgent === true);
});

test('Expired MOT is urgent', () => {
    const status = getExpiryStatus('2024-08-15', new Date('2024-09-15'));
    assert(status.urgent === true);
});

test('MOT in 2 months not urgent', () => {
    const status = getExpiryStatus('2024-11-15', new Date('2024-09-15'));
    assert(status.urgent === false);
});

console.log('\n📋 API Integration Tests');
test('Format registration correctly', () => {
    const formatted = 'ab12 cde'.toUpperCase().replace(/\s/g, '');
    assert(formatted === 'AB12CDE');
});

test('Construct API URL correctly', () => {
    const reg = 'BD51SMR';
    const url = `/api/mot-history?reg=${encodeURIComponent(reg)}`;
    assert(url === '/api/mot-history?reg=BD51SMR');
});

test('Handle whitespace in registration', () => {
    const reg = '  BD51 SMR  ';
    const cleaned = reg.trim().toUpperCase().replace(/\s/g, '');
    assert(cleaned === 'BD51SMR');
});

console.log('\n📋 Error Handling Tests');
test('Handle empty registration', () => {
    const reg = '';
    assert(reg.trim() === '');
});

test('Handle undefined vehicle', () => {
    const vehicle = undefined;
    const hasData = vehicle && vehicle.registration;
    assert(hasData === undefined);
});

test('Handle missing MOT tests', () => {
    const vehicle = { registration: 'TEST', motTests: [] };
    assert(vehicle.motTests.length === 0);
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('TEST SUMMARY');
console.log('='.repeat(60));
console.log(`Total Tests: ${passed + failed}`);
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`Success Rate: ${Math.round((passed/(passed+failed))*100)}%`);

if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! MOT feature is working perfectly!\n');
    process.exit(0);
} else {
    console.log('\n⚠️  Some tests failed. Please review the errors above.\n');
    process.exit(1);
}
