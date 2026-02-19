/**
 * GOV.UK MOT History API Integration (New API - v1)
 *
 * Updated to use the new DVSA MOT History API.
 * The old beta.check-mot.service.gov.uk was deprecated on September 1st, 2025.
 *
 * New API Documentation: https://documentation.history.mot.api.gov.uk/
 *
 * This is a FREE official UK government API that provides:
 * - Full MOT test history for any UK vehicle
 * - Mileage readings at each test
 * - Pass/fail results with reasons
 * - Advisory notes
 * - Test dates and expiry dates
 */

import { NextRequest, NextResponse } from 'next/server';

// ── Token cache (persists across warm invocations on Vercel) ──
let cachedToken: string | null = null;
let tokenExpiresAt = 0;

// ── Step 1: Get an OAuth 2.0 access token from Microsoft Entra ID ──
async function getAccessToken(): Promise<string> {
        // Return cached token if still valid (with 5-min buffer)
    if (cachedToken && Date.now() < tokenExpiresAt - 5 * 60 * 1000) {
                return cachedToken;
    }

    const clientId = process.env.MOT_CLIENT_ID;
        const clientSecret = process.env.MOT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
                throw new Error('MOT_CLIENT_ID or MOT_CLIENT_SECRET is not configured');
    }

    // Token URL - use MOT_TOKEN_URL env var if set, otherwise use default DVSA tenant
    const tokenUrl =
                process.env.MOT_TOKEN_URL ||
                'https://login.microsoftonline.com/a455b827-244f-4c97-b74b-0b0c24d845be/oauth2/v2.0/token';

    const body = new URLSearchParams({
                grant_type: 'client_credentials',
                client_id: clientId,
                client_secret: clientSecret,
                scope: 'https://tapi.dvsa.gov.uk/.default',
    });

    const res = await fetch(tokenUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body,
    });

    if (!res.ok) {
                const errText = await res.text();
                console.error('Token request failed:', res.status, errText);
                throw new Error(`Failed to obtain access token: ${res.status}`);
    }

    const data = await res.json();
        cachedToken = data.access_token;
        tokenExpiresAt = Date.now() + data.expires_in * 1000;
        return cachedToken!;
}

// ── Step 2: Handle the GET request ──
export async function GET(request: NextRequest) {
        const reg = request.nextUrl.searchParams.get('reg');

    if (!reg) {
                return NextResponse.json(
                    { error: 'Registration number is required' },
                    { status: 400 }
                            );
    }

    try {
                const accessToken = await getAccessToken();
                const apiKey = process.env.MOT_API_KEY;

            if (!apiKey) {
                            throw new Error('MOT_API_KEY is not configured');
            }

            // New API endpoint
            const apiUrl = `https://history.mot.api.gov.uk/v1/trade/vehicles/registration/${encodeURIComponent(reg)}`;

            const res = await fetch(apiUrl, {
                            headers: {
                                                Authorization: `Bearer ${accessToken}`,
                                                'X-API-Key': apiKey,
                            },
            });

            if (!res.ok) {
                            const errorData = await res.json().catch(() => null);
                            const errorCode = errorData?.errorCode || '';
                            const errorMessage = errorData?.errorMessage || '';

                    console.error('MOT API Error:', res.status, errorCode, errorMessage);

                    if (res.status === 404 || errorCode === 'MOTH-NF-01') {
                                        return NextResponse.json(
                                            { error: 'Vehicle not found. Please check the registration number.' },
                                            { status: 404 }
                                                            );
                    }

                    if (res.status === 400 || errorCode === 'MOTH-IV-03') {
                                        return NextResponse.json(
                                            { error: 'Invalid registration number format.' },
                                            { status: 400 }
                                                            );
                    }

                    return NextResponse.json(
                        { error: 'Failed to fetch MOT history. Please try again.' },
                        { status: res.status }
                                    );
            }

            const vehicleData = await res.json();

            // ── Step 3: Transform response to match frontend expectations ──
            const motTests = (vehicleData.motTests || []).map((test: any) => ({
                            completedDate: test.completedDate,
                            testResult: test.testResult,
                            expiryDate: test.expiryDate || null,
                            odometerValue: test.odometerValue || null,
                            odometerUnit: test.odometerUnit || null,
                            motTestNumber: test.motTestNumber || null,
                            // Map "defects" (new API) to "rfrAndComments" (frontend expects this)
                            rfrAndComments: (test.defects || []).map((defect: any) => ({
                                                type: defect.type,
                                                text: defect.text,
                                                dangerous: defect.dangerous || false,
                            })),
            }));

            // Derive motTestExpiryDate from the latest PASSED test
            const latestPass = motTests.find(
                            (t: any) => t.testResult === 'PASSED' && t.expiryDate
                        );

            const result = {
                            registration: vehicleData.registration,
                            make: vehicleData.make,
                            model: vehicleData.model,
                            primaryColour: vehicleData.primaryColour || null,
                            fuelType: vehicleData.fuelType || null,
                            firstUsedDate: vehicleData.firstUsedDate || null,
                            manufactureDate: vehicleData.manufactureDate || null,
                            engineSize: vehicleData.engineSize || null,
                            motTestExpiryDate: latestPass?.expiryDate || null,
                            motTests,
            };

            return NextResponse.json(result);
    } catch (err: any) {
                console.error('MOT API Error:', err.message || err);
                return NextResponse.json(
                    { error: 'Failed to fetch MOT history. Please try again.' },
                    { status: 500 }
                            );
    }
}
