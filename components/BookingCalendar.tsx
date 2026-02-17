'use client';
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { SALON_CONFIG, DB_TABLES } from '@/lib/config';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const isUS = SALON_CONFIG.locale === 'en-US';

const SERVICES = [
    { name: 'MOT Test', price: 54.85 },
    { name: 'Interim Service', price: 100 },
    { name: 'Full Service', price: 180 },
    { name: 'Oil & Filter Change', price: 75 },
    { name: 'Brake Check & Replace', price: 0, isQuote: true }, // Quote needed
    { name: 'Diagnostics', price: 50 },
    { name: 'Air Con Regas', price: 60 },
    { name: 'Bodywork / Dent Repair', price: 0, isQuote: true }, // Quote needed
    { name: 'Premium Valet', price: 40 },
    { name: 'Other / Custom Request', price: 0, isQuote: true }
];

export default function BookingCalendar() {
    const [selectedService, setSelectedService] = useState(SERVICES[1].name);
    const [customService, setCustomService] = useState(''); // For 'Other'

    // Derived service name for DB/Notes
    const serviceObj = SERVICES.find(s => s.name === selectedService);
    const finalService = selectedService.includes('Other') ? (customService || 'Custom Request') : selectedService;
    const isQuoteService = serviceObj?.isQuote || false;

    const priceDisplay = isQuoteService ? ' (Quote Required)' : (serviceObj && serviceObj.price > 0 ? ` (${SALON_CONFIG.currency}${serviceObj.price})` : '');


    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [bookingDetails, setBookingDetails] = useState<any>(null); // Store extras for success screen
    const [takenTimes, setTakenTimes] = useState<string[]>([]);
    const [loadingTimes, setLoadingTimes] = useState(false);
    const [step, setStep] = useState(1); // 1: Date/Time, 2: Details, 3: Success

    const [dates, setDates] = useState<Date[]>([]);

    useEffect(() => {
        const today = new Date();
        const nextTwoWeeks = Array.from({ length: 14 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            return d;
        });
        setDates(nextTwoWeeks);
    }, []);

    // Fetch availability when date is selected
    React.useEffect(() => {
        if (!selectedDate) return;

        const fetchAvailability = async () => {
            setLoadingTimes(true);
            setTakenTimes([]); // Reset

            // Define start and end of the selected day
            const startOfDay = new Date(selectedDate);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(selectedDate);
            endOfDay.setHours(23, 59, 59, 999);

            const { data } = await supabase
                .from(DB_TABLES.appointments)
                .select('appt_time')
                .gte('appt_time', startOfDay.toISOString())
                .lte('appt_time', endOfDay.toISOString())
                .neq('status', 'cancelled'); // Don't block cancelled slots

            if (data) {
                const counts: Record<string, number> = {};

                // Count bookings per slot
                data.forEach(app => {
                    const date = new Date(app.appt_time);
                    const timeKey = date.getHours().toString().padStart(2, '0') + ':00';
                    counts[timeKey] = (counts[timeKey] || 0) + 1;
                });

                // Filter out times where count >= totalBays
                const fullTimes = Object.keys(counts).filter(time => counts[time] >= (SALON_CONFIG.totalBays || 1));
                setTakenTimes(fullTimes);
            }
            setLoadingTimes(false);
        };
        fetchAvailability();
    }, [selectedDate]);

    const downloadCalendarFile = () => {
        if (!selectedDate || !selectedTime) return;

        const startDate = new Date(selectedDate);
        const [hours, minutes] = selectedTime.split(':').map(Number);
        startDate.setHours(hours, minutes, 0, 0);

        const endDate = new Date(startDate);
        endDate.setHours(hours + 1, minutes, 0, 0);

        // Helper: Format date to UTC string YYYYMMDDTHHmmssZ
        const formatICS = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const now = new Date();

        // ICS Content
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            `PRODID:-//${SALON_CONFIG.name.replace(/\s+/g, '')}//Appointment V1.0//EN`,
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            `UID:appt-${now.getTime()}@${SALON_CONFIG.name.replace(/\s+/g, '').toLowerCase()}.app`,
            `DTSTAMP:${formatICS(now)}`,
            `DTSTART:${formatICS(startDate)}`,
            `DTEND:${formatICS(endDate)}`,
            `SUMMARY:Appointment at ${SALON_CONFIG.name}`,
            `DESCRIPTION:Your appointment is confirmed. We look forward to seeing you!`,
            `LOCATION:${SALON_CONFIG.name}`,
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'appointment.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (step === 3) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                <h2 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>Thank You!</h2>
                <p style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
                    We appreciate you choosing {SALON_CONFIG.name}.
                </p>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                    Your appointment for <strong>{finalService}{priceDisplay}</strong> is confirmed for <strong>{selectedDate?.toLocaleDateString()} at {selectedTime}</strong>.

                    {bookingDetails?.guest && (
                        <span style={{ display: 'block', color: 'var(--color-primary)', fontWeight: 600, marginTop: '0.5rem' }}>
                            🎁 Gift for: {bookingDetails.guest}
                        </span>
                    )}

                    {bookingDetails?.drink && (
                        <span style={{ display: 'block', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                            ☕ {bookingDetails.drink} &nbsp; | &nbsp; 🧘 {bookingDetails?.vibe || 'Standard Vibe'}
                        </span>
                    )}

                    <br />
                    <i style={{ fontSize: '0.9rem', opacity: 0.8 }}>Please note our 48h cancellation policy.</i>
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <button onClick={downloadCalendarFile} className="btn btn-primary">
                        📅 Add to Calendar
                    </button>

                    <button onClick={() => {
                        const cleanNumber = SALON_CONFIG.whatsapp.replace(/\D/g, '');

                        let msg = `Hi ${SALON_CONFIG.name}, confirming ${finalService}${priceDisplay} on ${selectedDate?.toLocaleDateString()} at ${selectedTime}.`;

                        if (bookingDetails?.guest) msg += ` 🎁 For: ${bookingDetails.guest}.`;
                        if (bookingDetails?.drink) msg += ` ☕ Request: ${bookingDetails.drink}`;
                        if (bookingDetails?.vibe) msg += ` (${bookingDetails.vibe}).`;

                        window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`, '_blank');
                    }} className="btn" style={{ background: '#25D366', color: 'white', border: 'none' }}>
                        WhatsApp Us Details
                    </button>

                    <button onClick={() => { setStep(1); setSelectedDate(null); setSelectedTime(null); }} className="btn btn-ghost">
                        Book Another
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>

            {/* Step 1: Calendar & Time */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>1. Select Service</h3>
                <div style={{ marginBottom: '2rem' }}>
                    <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-primary)', fontSize: '1rem', background: 'white', fontWeight: 600 }}
                    >
                        {SERVICES.map(s => (
                            <option key={s.name} value={s.name}>
                                {s.name} {s.price > 0 ? `(${SALON_CONFIG.currency}${s.price})` : (s.name.includes('Consultation') ? '' : '')}
                            </option>
                        ))}
                    </select>
                    {selectedService === 'Other / Custom Request' && (
                        <input
                            placeholder="Please describe what you need..."
                            value={customService}
                            onChange={(e) => setCustomService(e.target.value)}
                            style={{
                                width: '100%',
                                marginTop: '0.5rem',
                                padding: '1rem',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-primary)',
                                background: 'white'
                            }}
                        />
                    )}
                </div>

                <h3 style={{ marginBottom: '1.5rem' }}>2. Select Date & Time</h3>

                {/* Calendar Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', marginBottom: '2rem' }}>
                    {DAYS.map(d => (
                        <div key={d} style={{
                            textAlign: 'center', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-muted)',
                            marginBottom: '0.5rem'
                        }}>
                            {d}
                        </div>
                    ))}
                    {dates.map((date, i) => {
                        const isSelected = selectedDate?.toDateString() === date.toDateString();
                        return (
                            <button
                                key={i}
                                onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                                style={{
                                    aspectRatio: '1',
                                    width: '100%',
                                    borderRadius: '8px',
                                    border: isSelected ? '2px solid var(--color-primary)' : '1px solid transparent',
                                    background: isSelected ? 'var(--color-primary)' : 'rgba(0,0,0,0.03)',
                                    color: isSelected ? 'white' : 'inherit',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: isSelected ? 700 : 400
                                }}
                            >
                                {date.getDate()}
                            </button>
                        );
                    })}
                </div>


                {/* Time Slots */}
                {
                    selectedDate && (
                        <div>
                            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>
                                {loadingTimes ? 'Checking availability...' : 'Available Times'}
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                                {TIMES.map(time => {
                                    const isTaken = takenTimes.includes(time);
                                    return (
                                        <button
                                            key={time}
                                            disabled={isTaken}
                                            onClick={() => setSelectedTime(time)}
                                            style={{
                                                padding: '0.5rem',
                                                borderRadius: 'var(--radius-sm)',
                                                border: '1px solid var(--color-border)',
                                                background: selectedTime === time ? 'var(--color-text-main)' : (isTaken ? 'var(--color-bg-body)' : 'transparent'),
                                                color: selectedTime === time ? 'white' : (isTaken ? 'var(--color-text-muted)' : 'inherit'),
                                                cursor: isTaken ? 'not-allowed' : 'pointer',
                                                opacity: isTaken ? 0.5 : 1,
                                                textDecoration: isTaken ? 'line-through' : 'none'
                                            }}
                                        >
                                            {time}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )
                }
            </div >

            {/* Summary / Form */}
            < div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%' }
            }>
                <h3 style={{ marginBottom: '1.5rem' }}>Your Details</h3>

                {
                    !selectedTime ? (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                            Please select a date and time first.
                        </div>
                    ) : (
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const name = formData.get('name') as string;
                            const phone = formData.get('phone') as string;
                            const whatsapp = formData.get('whatsapp') === 'on';
                            const address = formData.get('address') as string;
                            const isPickup = formData.get('isPickup') === 'on';

                            // Car Details
                            const make = formData.get('make') as string;
                            const model = formData.get('model') as string;
                            const year = formData.get('year') as string;
                            const color = formData.get('color') as string;
                            const motDue = formData.get('mot_due') as string;
                            const reg = formData.get('reg') as string;
                            const notes = formData.get('notes') as string;

                            // Use the real selected date and force strict scheduling (e.g. 09:00:00)
                            const bookingDate = new Date(selectedDate!);
                            bookingDate.setHours(parseInt(selectedTime?.split(':')[0] || '9'));
                            bookingDate.setMinutes(0, 0, 0);

                            let finalNotes = `Service: ${finalService}${priceDisplay} | WhatsApp: ${whatsapp}`;
                            finalNotes += ` | Colour: ${color || 'N/A'} | MOT Due: ${motDue || 'N/A'}`;
                            if (isPickup) finalNotes += ` | **REQUEST PICKUP** at: ${address || 'Address not provided'}`;
                            if (notes) finalNotes += ` | Notes: ${notes}`;

                            const promise = async () => {
                                // 1. Insert into Supabase
                                const { error } = await supabase.from(DB_TABLES.appointments).insert({
                                    client_name: name,
                                    client_phone: phone,
                                    appt_time: bookingDate.toISOString(),
                                    car_make: make,
                                    car_model: model,
                                    car_year: year,
                                    car_reg: reg,
                                    status: 'confirmed',
                                    notes: finalNotes
                                });

                                if (error) throw error;

                                // 2. Simulate WhatsApp confirmation
                                await new Promise(r => setTimeout(r, 1000));

                                // In a real app with GreenAPI/Twilio WhatsApp, we would trigger the API here.
                                // For MVP, we show a success message.
                                return isQuoteService
                                    ? `Request Received! We'll WhatsApp you a quote shortly.`
                                    : `Booking Confirmed! You'll receive a WhatsApp confirmation.`;
                            };

                            toast.promise(promise(), {
                                loading: isQuoteService ? 'Sending request...' : 'Confirming appointment...',
                                success: (msg) => {
                                    setStep(3);
                                    return msg;
                                },
                                error: 'Error processing request'
                            });
                        }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Selected Slot</label>
                                <div style={{ fontWeight: 600 }}>{selectedDate?.toLocaleDateString()} @ {selectedTime}</div>
                            </div>


                            {/* Vehicle Details */}
                            <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                                <h4 style={{ marginBottom: '1rem', color: 'var(--color-primary)', fontSize: '1rem' }}>Vehicle Details</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Make</label>
                                        <input required name="make" placeholder="e.g. Ford" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Model</label>
                                        <input required name="model" placeholder="e.g. Fiesta" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Year</label>
                                        <input name="year" placeholder="e.g. 2018" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Registration</label>
                                        <input
                                            required
                                            name="reg"
                                            placeholder="REG PLATE"
                                            style={{
                                                width: '100%',
                                                padding: '1rem',
                                                borderRadius: 'var(--radius-sm)',
                                                border: '2px solid var(--color-primary)',
                                                textTransform: 'uppercase',
                                                fontWeight: 800,
                                                fontSize: '1.2rem',   // Slightly reduced to fit 7 chars
                                                letterSpacing: '0.05em', // tighter spacing
                                                textAlign: 'center',
                                                background: '#ffcc00',
                                                color: 'black'
                                            }}
                                        />
                                    </div>
                                    <div style={{ padding: '0.25rem 0' }}></div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Car Colour</label>
                                            <input name="color" placeholder="e.g. Silver" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'white', color: 'black' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>MOT Due Date</label>
                                            <input name="mot_due" type="date" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontFamily: 'inherit', background: 'white', color: 'black' }} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Details */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Your Name</label>
                                    <input required name="name" placeholder="John Doe" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Phone Number</label>
                                    <input
                                        required
                                        name="phone"
                                        type="tel"
                                        placeholder="07700 900000"
                                        onInput={(e) => {
                                            // Strict number-only input
                                            e.currentTarget.value = e.currentTarget.value.replace(/[^0-9+\s]/g, '');
                                        }}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                                    />
                                </div>
                            </div>

                            {/* Pickup Request */}
                            <div style={{ padding: '1rem 0' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    <input type="checkbox" name="isPickup" onChange={(e) => {
                                        const addressContainer = document.getElementById('address-container');
                                        if (addressContainer) addressContainer.style.display = e.target.checked ? 'block' : 'none';
                                    }} style={{ width: '1rem', height: '1rem' }} />
                                    🚛 Request Vehicle Pick-up (+£20)
                                </label>
                                <div id="address-container" style={{ display: 'none', marginTop: '0.5rem' }}>
                                    <input
                                        name="address"
                                        placeholder="Enter Collection Address"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-primary)', background: 'white' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Issues / Notes</label>
                                <textarea name="notes" placeholder="Describe any specific issues (e.g. strange noise when braking)..." style={{
                                    width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--color-border)', minHeight: '80px', background: 'white'
                                }} />
                            </div>

                            <div style={{ background: 'var(--color-bg-body)', border: '1px solid var(--color-border)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--color-text-main)' }}>
                                <p style={{ marginBottom: '0.75rem', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary)', textAlign: 'center' }}>
                                    {isQuoteService ? 'Request Quote & Book' : 'Confirm Booking'}
                                </p>
                                <p style={{ marginBottom: '1rem', lineHeight: 1.6 }}>
                                    {isQuoteService
                                        ? 'We will review your request and send a price estimate before confirming the slot.'
                                        : 'We will contact you to confirm the final price if extra parts are needed.'}
                                </p>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer', padding: '0.5rem', background: 'rgba(255,255,255,0.5)', borderRadius: 'var(--radius-sm)' }}>
                                    <input required type="checkbox" style={{ marginTop: '0.3rem', width: '1.1rem', height: '1.1rem' }} />
                                    <span style={{ fontWeight: 600 }}>I agree to the service terms.</span>
                                </label>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input type="checkbox" name="whatsapp" id="whatsapp" style={{ width: '1rem', height: '1rem' }} />
                                <label htmlFor="whatsapp" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>Also send confirmation via WhatsApp</label>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
                                Confirm Booking
                            </button>
                        </form>
                    )
                }
            </div >

        </div >
    );
}
