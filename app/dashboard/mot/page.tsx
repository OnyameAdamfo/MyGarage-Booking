'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { DB_TABLES } from '@/lib/config';
import { Send, Calendar, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function MOTReminders() {
    const [reminders, setReminders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReminders = async () => {
            // Fetch all appointments
            const { data } = await supabase
                .from(DB_TABLES.appointments)
                .select('*')
                .order('created_at', { ascending: false });

            if (data) {
                // Parse notes for MOT Dates
                const withMOT = data.map((appt: any) => {
                    const motMatch = appt.notes?.match(/MOT Due: ([^|]+)/);
                    if (motMatch && motMatch[1].trim() !== 'N/A') {
                        return {
                            ...appt,
                            motDue: motMatch[1].trim()
                        };
                    }
                    return null;
                }).filter(Boolean); // Only keep those with MOT dates

                // Sort by due date (closest first)
                withMOT.sort((a: any, b: any) => new Date(a.motDue).getTime() - new Date(b.motDue).getTime());
                setReminders(withMOT);
            }
            setLoading(false);
        };
        fetchReminders();
    }, []);

    const sendReminder = (appt: any) => {
        const phone = appt.client_phone?.replace(/\D/g, '') || '';
        const msg = `Hi ${appt.client_name}, this is MyGarage. Our records show your ${appt.car_model} MOT is due on ${appt.motDue}. Avoid a fine and book your slot now: https://mygarage.app/book`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
        toast.success('WhatsApp opened!');
    };

    if (loading) return <div className="container" style={{ padding: '4rem' }}>Loading Reminders...</div>;

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Calendar size={40} /> MOT Reminders
            </h1>

            <div className="glass-panel" style={{ padding: '2rem' }}>
                <p style={{ marginBottom: '2rem', color: 'var(--color-text-muted)' }}>
                    Below are clients who have provided their MOT expiry dates. Send them a WhatsApp reminder to secure their booking.
                </p>

                {reminders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                        No MOT dates recorded yet. Ask clients to fill this in during booking!
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {reminders.map(appt => {
                            const daysUntil = Math.ceil((new Date(appt.motDue).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                            const isUrgent = daysUntil < 7 && daysUntil >= 0;
                            const isOverdue = daysUntil < 0;

                            return (
                                <div key={appt.id} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '1.5rem', background: isOverdue ? '#fee2e2' : (isUrgent ? '#fef3c7' : 'var(--color-bg-surface)'),
                                    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            {appt.car_reg} <span style={{ fontWeight: 400 }}>({appt.car_make} {appt.car_model})</span>
                                            {isOverdue && <span style={{ fontSize: '0.8rem', background: '#ef4444', color: 'white', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>EXPIRED</span>}
                                        </div>
                                        <div style={{ color: 'var(--color-text-muted)' }}>
                                            Owner: {appt.client_name} • MOT Due: <strong>{appt.motDue}</strong> ({daysUntil} days)
                                        </div>
                                    </div>

                                    <button className="btn btn-primary" onClick={() => sendReminder(appt)} style={{ gap: '0.5rem' }}>
                                        <Send size={16} /> Remind
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
