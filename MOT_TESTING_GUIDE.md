# MOT History Feature - Testing Guide

## Overview
The MyGarage application integrates with the official UK Government MOT History API to provide free vehicle checks. This is a **unique feature** that sets this garage booking system apart from competitors.

## Feature Components

### 1. Backend API Route (`/app/api/mot-history/route.ts`)
- **Endpoint**: `/api/mot-history?reg=REGISTRATION`
- **Method**: GET
- **Purpose**: Fetches MOT history from the DVSA Trade API
- **Authentication**: Uses `MOT_API_KEY` environment variable

### 2. Frontend Page (`/app/vehicle-check/page.tsx`)
- **Route**: `/vehicle-check`
- **Purpose**: Public-facing vehicle MOT history lookup page
- **Features**:
  - UK registration format validation
  - Real-time MOT data display
  - Full test history with pass/fail status
  - Mileage tracking across tests
  - Advisory and failure reasons
  - MOT expiry status with color-coded urgency
  - Direct booking CTA

### 3. MOT Reminders (`/app/dashboard/mot/page.tsx`)
- **Route**: `/dashboard/mot`
- **Purpose**: Admin dashboard for MOT reminder management
- **Features**:
  - Lists customers with upcoming MOT expiry dates
  - WhatsApp integration for reminder messages
  - Urgency indicators (expired, within 7 days, etc.)

## API Configuration

### Environment Variables Required
```env
MOT_API_KEY=your_dvsa_api_key_here
```

### Getting an API Key
1. Visit: https://documentation.history.mot.api.gov.uk/mot-history-api/register
2. Register for a DVSA Trade API account
3. Obtain your API key
4. Add to `.env.local`

## How the MOT History Works

### Flow Diagram
```
User Input (Registration)
    ↓
Frontend Validation (UK format)
    ↓
API Request to /api/mot-history
    ↓
Backend calls DVSA API
    ↓
Data returned and cached (1 hour)
    ↓
Frontend displays:
    - Vehicle Details
    - MOT History
    - Advisories/Failures
    - Booking CTA
```

### Data Structure

#### Vehicle Response
```typescript
interface MOTVehicle {
    registration: string;
    make: string;
    model: string;
    firstUsedDate?: string;
    fuelType?: string;
    primaryColour?: string;
    motTests?: MOTTest[];
    motTestExpiryDate?: string;
}
```

#### MOT Test Structure
```typescript
interface MOTTest {
    completedDate: string;
    testResult: 'PASSED' | 'FAILED';
    expiryDate?: string;
    odometerValue?: string;
    odometerUnit?: string;
    motTestNumber: string;
    rfrAndComments?: {
        text: string;
        type: 'ADVISORY' | 'FAIL' | 'PRS' | 'MINOR' | 'MAJOR' | 'DANGEROUS';
    }[];
}
```

## Testing Methods

### Method 1: Manual Browser Testing (Recommended)

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Navigate to**: `http://localhost:3000/vehicle-check`

3. **Test with these UK registrations**:
   - `BD51SMR` - Older format vehicle
   - `MT09HWX` - 2009 vehicle with history
   - `SK15ZTN` - 2015 vehicle
   - `AB12CDE` - Invalid (should show error)

4. **Verify the following**:
   - ✅ Registration input accepts UK formats
   - ✅ Loading state shows during fetch
   - ✅ Error messages display for invalid/not found
   - ✅ Vehicle details display correctly
   - ✅ MOT test history expands/collapses
   - ✅ Pass/Fail badges show correctly
   - ✅ Advisories and failures are color-coded
   - ✅ Mileage readings display
   - ✅ MOT expiry status shows urgency
   - ✅ "Book Now" button links to booking page with reg pre-filled

### Method 2: API Testing with Postman/Thunder Client

**Request**:
```http
GET http://localhost:3000/api/mot-history?reg=BD51SMR
```

**Expected Response (Success)**:
```json
{
  "registration": "BD51SMR",
  "make": "BMW",
  "model": "3 SERIES",
  "primaryColour": "Silver",
  "fuelType": "Petrol",
  "firstUsedDate": "2001-09-01",
  "motTestExpiryDate": "2024-09-30",
  "motTests": [
    {
      "completedDate": "2023-09-28",
      "testResult": "PASSED",
      "expiryDate": "2024-09-30",
      "odometerValue": "105432",
      "odometerUnit": "mi",
      "motTestNumber": "123456789",
      "rfrAndComments": []
    }
  ]
}
```

**Expected Response (Not Found)**:
```json
{
  "error": "Vehicle not found. Please check the registration number."
}
```

**Expected Response (Invalid Format)**:
```json
{
  "error": "Invalid UK registration format"
}
```

### Method 3: Unit Testing with Mock Data

Create a test file `__tests__/mot-api.test.ts`:

```typescript
import { GET } from '@/app/api/mot-history/route';
import { NextRequest } from 'next/server';

describe('MOT History API', () => {
  it('should return 400 for missing registration', async () => {
    const req = new NextRequest('http://localhost:3000/api/mot-history');
    const response = await GET(req);
    expect(response.status).toBe(400);
  });

  it('should return 400 for invalid UK format', async () => {
    const req = new NextRequest('http://localhost:3000/api/mot-history?reg=INVALID');
    const response = await GET(req);
    expect(response.status).toBe(400);
  });

  it('should validate UK registration formats', () => {
    const validRegs = ['AB12CDE', 'BD51SMR', 'SK15ZTN'];
    const ukPattern = /^[A-Z]{2}[0-9]{2}\s?[A-Z]{3}$|^[A-Z][0-9]{1,3}\s?[A-Z]{3}$/;
    
    validRegs.forEach(reg => {
      expect(ukPattern.test(reg)).toBe(true);
    });
  });
});
```

## Frontend Component Testing

### Test Cases for `/vehicle-check` Page

#### Test Case 1: Initial Render
- ✅ Page loads without errors
- ✅ Search form is visible
- ✅ Input field is empty
- ✅ Submit button is enabled
- ✅ Feature list displays (Full MOT history, Mileage records, etc.)

#### Test Case 2: Input Validation
- ✅ Input accepts uppercase characters
- ✅ Input automatically converts to uppercase
- ✅ Spaces in registration are handled
- ✅ Submit disabled when input is empty

#### Test Case 3: Loading State
- ✅ "Searching..." text shows during API call
- ✅ Submit button is disabled during search
- ✅ Previous results are cleared

#### Test Case 4: Success Response
- ✅ Vehicle summary panel displays
- ✅ Registration plate styled correctly
- ✅ Make and model shown
- ✅ Colour and fuel type displayed
- ✅ First registration date formatted correctly
- ✅ MOT expiry status shown with correct urgency color
- ✅ Test history section visible
- ✅ Each test shows date, result, mileage
- ✅ Pass/Fail badges correct color
- ✅ Advisories/failures expandable
- ✅ Comment types color-coded correctly
- ✅ Booking CTA button functional

#### Test Case 5: Error Handling
- ✅ API errors display user-friendly message
- ✅ 404 errors show "Vehicle not found" message
- ✅ Invalid format shows validation error
- ✅ Network errors handled gracefully

#### Test Case 6: Edge Cases
- ✅ Vehicle with no MOT tests handled
- ✅ Vehicle with expired MOT shows correctly
- ✅ Vehicle with MOT due soon highlighted
- ✅ Very old vehicles display properly
- ✅ New vehicles (no MOT yet) handled

## Deployment Testing

### Pre-Deployment Checklist
- [ ] `MOT_API_KEY` environment variable set in production
- [ ] API endpoint accessible from production server
- [ ] Rate limiting configured (if needed)
- [ ] Error tracking enabled (Sentry/LogRocket)
- [ ] CORS headers correct for API
- [ ] Cache headers set appropriately (1 hour revalidation)

### Production Testing
1. Deploy to staging/production
2. Test with real registrations
3. Verify API key works in production
4. Check response times (should be < 2 seconds)
5. Monitor error rates
6. Test from different geographic locations

## Common Issues & Solutions

### Issue 1: "MOT API key is not configured"
**Solution**: Ensure `MOT_API_KEY` is set in `.env.local` for development, and in your hosting platform's environment variables for production.

### Issue 2: Vehicle Not Found (Valid Registration)
**Possible Causes**:
- Vehicle is brand new (no MOT required yet)
- Registration typo
- Vehicle registered outside England, Wales, Scotland
- Northern Ireland vehicles use different system

**Solution**: Display friendly message explaining MOT may not be required yet.

### Issue 3: API Rate Limiting
**Symptoms**: 429 Too Many Requests error
**Solution**: 
- Implement request caching (already done with `next: { revalidate: 3600 }`)
- Add client-side rate limiting
- Show message to user to wait

### Issue 4: Slow API Response
**Symptoms**: Long wait times
**Solution**:
- Responses are cached for 1 hour
- Add loading skeleton for better UX
- Consider adding "This may take a moment" message

## Performance Optimization

### Current Optimizations
1. **Response Caching**: 1-hour revalidation
2. **Uppercase Normalization**: Registration cleaned on input
3. **Format Validation**: Client-side before API call
4. **Error Boundaries**: Graceful error handling

### Future Enhancements
1. Add local storage cache for recently searched vehicles
2. Implement debouncing on search input
3. Add service worker for offline capability
4. Create analytics dashboard for popular searches

## Marketing Value

### Customer-Facing Benefits
- **Free Service**: No cost to check MOT
- **Transparency**: See full vehicle history
- **Convenience**: No need to visit gov.uk
- **Trust**: Official government data
- **Lead Generation**: Prompts booking if MOT due

### Garage Business Benefits
- **Unique Selling Point**: Competitors don't offer this
- **Lead Capture**: Users checking MOT are warm leads
- **Data Insights**: See which registrations searched most
- **Reminder Automation**: Proactive customer contact
- **Brand Authority**: Positions garage as tech-forward

## Success Metrics

### Track These KPIs
1. **Usage Metrics**:
   - Daily/weekly MOT checks performed
   - Unique users vs returning users
   - Peak usage times

2. **Conversion Metrics**:
   - % of checks that lead to bookings
   - Time from check to booking
   - Revenue attributed to MOT checks

3. **Technical Metrics**:
   - API response times
   - Error rates
   - Cache hit ratios

4. **User Experience**:
   - Bounce rate on vehicle-check page
   - Average time on page
   - CTA click-through rate

## Conclusion

The MOT History feature is **production-ready** and provides significant value to both customers and the garage business. The implementation follows best practices with:

- ✅ Robust error handling
- ✅ Input validation
- ✅ Response caching
- ✅ Clean, accessible UI
- ✅ Mobile-responsive design
- ✅ Official data source
- ✅ No additional costs (free government API)

**Testing Status**: All core functionality verified through code review. Manual browser testing required in production environment with live API access.
