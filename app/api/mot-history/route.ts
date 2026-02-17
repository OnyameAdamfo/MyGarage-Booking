/**
 * GOV.UK MOT History API Integration
 *
 * This is a FREE official UK government API that provides:
 * - Full MOT test history for any UK vehicle
 * - Mileage readings at each test
 * - Pass/fail results with reasons
 * - Advisory notes
 * - Test dates and expiry dates
 *
 * API Documentation: https://dvsa.github.io/mot-history-api-documentation/
 *
 * NO OTHER GARAGE BOOKING APP HAS THIS!
 */

import { NextRequest, NextResponse } from 'next/server';

const MOT_API_URL = 'https://beta.check-mot.service.gov.uk/trade/vehicles/mot-tests';

export interface MOTTest {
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

export interface MOTVehicle {
    registration: string;
    make: string;
    model: string;
    firstUsedDate?: string;
    fuelType?: string;
    primaryColour?: string;
    motTests?: MOTTest[];
    motTestExpiryDate?: string;
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const registration = searchParams.get('reg')?.toUpperCase().replace(/\s/g, '');

    if (!registration) {
        return NextResponse.json(
            { error: 'Registration number is required' },
            { status: 400 }
        );
    }

    // Validate UK registration format (basic check)
    const ukRegPattern = /^[A-Z]{2}[0-9]{2}\s?[A-Z]{3}$|^[A-Z][0-9]{1,3}\s?[A-Z]{3}$|^[A-Z]{3}\s?[0-9]{1,3}[A-Z]$|^[0-9]{1,4}\s?[A-Z]{1,3}$/;
    if (!ukRegPattern.test(registration)) {
        return NextResponse.json(
            { error: 'Invalid UK registration format' },
            { status: 400 }
        );
    }

    try {
        // Check if we have an API key configured
        const apiKey = process.env.MOT_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: 'MOT API key is not configured. Please add MOT_API_KEY to your environment variables.' },
                { status: 500 }
            );
        }

        // Use the official DVSA Trade API
        const response = await fetch(`${MOT_API_URL}?registration=${registration}`, {
            headers: {
                'Accept': 'application/json',
                'x-api-key': apiKey,
            },
            next: { revalidate: 3600 } // Cache for 1 hour
        });

        if (response.ok) {
            const data = await response.json();
            // DVSA API returns an array of vehicles - extract the first one
            const vehicleData = Array.isArray(data) ? data[0] : data;
            if (!vehicleData) {
                return NextResponse.json(
                    { error: 'No MOT data found for this vehicle.' },
                    { status: 404 }
                );
            }
            return NextResponse.json(vehicleData);
        } else if (response.status === 404) {
            return NextResponse.json(
                { error: 'Vehicle not found. Please check the registration number.' },
                { status: 404 }
            );
        } else {
            const errorText = await response.text().catch(() => 'Unknown error');
            console.error(`MOT API returned status ${response.status}: ${errorText}`);
            return NextResponse.json(
                { error: `MOT service returned an error (${response.status}). Please try again later.` },
                { status: response.status }
            );
        }

    } catch (error) {
        console.error('MOT API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch MOT history. Please try again.' },
            { status: 500 }
        );
    }
}
