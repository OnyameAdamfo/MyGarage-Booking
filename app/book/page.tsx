import React from 'react';
import BookingCalendar from '@/components/BookingCalendar';

export default function BookPage() {
    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ marginBottom: '1rem' }}>Book Your Appointment</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1.25rem' }}>
                    Select a time that works for you.
                </p>
            </div>

            <BookingCalendar />
        </div>
    );
}
