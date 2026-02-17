/**
 * Vehicle History API
 *
 * Returns all appointments and work done on a specific vehicle registration.
 * This creates a complete service history that:
 * - Adds value for the customer (documented history)
 * - Helps technicians see previous work
 * - Can be exported as PDF for vehicle sale
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { DB_TABLES } from '@/lib/config';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const registration = searchParams.get('reg')?.toUpperCase().replace(/\s/g, '');

    if (!registration) {
        return NextResponse.json(
            { error: 'Registration number is required' },
            { status: 400 }
        );
    }

    try {
        // Fetch all appointments for this registration
        const { data: appointments, error: apptError } = await supabase
            .from(DB_TABLES.appointments)
            .select('*')
            .ilike('car_reg', `%${registration}%`)
            .order('appt_time', { ascending: false });

        if (apptError) {
            console.error('Appointments error:', apptError);
            return NextResponse.json(
                { error: 'Failed to fetch vehicle history' },
                { status: 500 }
            );
        }

        // Fetch services for these appointments
        const serviceIds = appointments?.map(a => a.service_id).filter(Boolean) || [];
        let servicesMap: Record<string, any> = {};

        if (serviceIds.length > 0) {
            const { data: services } = await supabase
                .from(DB_TABLES.services)
                .select('*')
                .in('id', serviceIds);

            if (services) {
                services.forEach(s => {
                    servicesMap[s.id] = s;
                });
            }
        }

        // Fetch any DVI reports for these appointments
        const appointmentIds = appointments?.map(a => a.id) || [];
        let dviReports: Record<string, any> = {};

        if (appointmentIds.length > 0) {
            const { data: dviData } = await supabase
                .from(DB_TABLES.dvi || 'garage_dvi')
                .select('*')
                .in('appointment_id', appointmentIds);

            if (dviData) {
                dviData.forEach(dvi => {
                    dviReports[dvi.appointment_id] = dvi;
                });
            }
        }

        // Build the vehicle history response
        const history = appointments?.map(appt => {
            const service = appt.service_id ? servicesMap[appt.service_id] : null;
            return {
                id: appt.id,
                date: appt.appt_time,
                status: appt.status,
                service: service?.name || extractServiceFromNotes(appt.notes),
                category: service?.category,
                price: service?.price_text,
                duration: service?.duration_min,
                notes: appt.notes,
                hasDVI: !!dviReports[appt.id],
                dviStatus: dviReports[appt.id]?.status
            };
        }) || [];

        // Get vehicle info from most recent appointment
        const latestAppt = appointments?.[0];
        const vehicleInfo = latestAppt ? {
            registration: latestAppt.car_reg,
            make: latestAppt.car_make,
            model: latestAppt.car_model,
            year: latestAppt.car_year,
            owner: latestAppt.client_name
        } : null;

        // Calculate stats
        const stats = {
            totalVisits: history.length,
            completedJobs: history.filter(h => h.status === 'completed').length,
            totalDVIs: Object.keys(dviReports).length,
            firstVisit: history.length > 0 ? history[history.length - 1].date : null,
            lastVisit: history.length > 0 ? history[0].date : null
        };

        return NextResponse.json({
            vehicle: vehicleInfo,
            history,
            stats,
            registration
        });

    } catch (error) {
        console.error('Vehicle history error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch vehicle history' },
            { status: 500 }
        );
    }
}

// Helper to extract service from notes
function extractServiceFromNotes(notes?: string): string | null {
    if (!notes) return null;
    const match = notes.match(/Service: ([^|]+)/);
    return match ? match[1].trim() : null;
}
