import React from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DB_TABLES, SALON_CONFIG } from '@/lib/config';
import { CheckCircle2, Circle, Clock, Car, Wrench, Search, Flag, ClipboardCheck } from 'lucide-react';

export const revalidate = 0; // Dynamic

// Progress Stages Configuration
const STAGES = [
    { id: 'confirmed', label: 'Booked', icon: Clock, desc: 'Appointment confirmed.' },
    { id: 'checked_in', label: 'Checked In', icon: Car, desc: 'Vehicle arrived at garage.' },
    { id: 'on_ramp', label: 'In Progress', icon: Wrench, desc: 'Technician working on vehicle.' },
    { id: 'quality_check', label: 'Quality Check', icon: Search, desc: 'Final safety inspection.' },
    { id: 'ready', label: 'Ready', icon: CheckCircle2, desc: 'Ready for collection.' }
];

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    // Check for DVI Report
    const { data: dviReport } = await supabase.from('garage_dvi').select('id, status').eq('appointment_id', id).single();

    const { data: _data, error } = await supabase
        .from(DB_TABLES.appointments)
        .select(`*, ${DB_TABLES.services}(name)`)
        .eq('id', id)
        .single();

    // Bypass strict typing for joined table
    const appt = _data as any;

    if (error || !appt) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
                <h1>Booking Not Found</h1>
                <p>Please check the link and try again.</p>
                <Link href="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>Return Home</Link>
            </div>
        );
    }

    // Determine current stage index
    const currentStatus = appt.status;
    // Map database status to stage index
    // If status is not in our list (e.g. 'pending'), default to 0
    let fillToIndex = STAGES.findIndex(s => s.id === currentStatus);
    if (fillToIndex === -1 && currentStatus !== 'cancelled') fillToIndex = 0;
    if (currentStatus === 'completed') fillToIndex = STAGES.length - 1;

    // Helper to extract clean service name (same logic as dashboard)
    const serviceName = (appt[DB_TABLES.services] as any)?.name
        || (appt.notes?.match(/Service: ([^|]+)/)?.[1]?.trim())
        || 'Service';

    return (
        <div className="container" style={{ paddingBottom: '4rem', maxWidth: '800px' }}>
            {/* Header / Car ID */}
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'inline-block', padding: '0.5rem 1.5rem', background: '#ffcc00', color: 'black', fontWeight: 800, borderRadius: '4px', fontSize: '1.5rem', marginBottom: '1rem', letterSpacing: '0.1em' }}>
                    {appt.car_reg || 'REG PLATE'}
                </div>
                <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{serviceName}</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>
                    {new Date(appt.appt_time).toLocaleDateString()} at {new Date(appt.appt_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>

                {dviReport && (
                    <div style={{ marginTop: '1.5rem' }}>
                        <a href={`/dvi/view/${id}`} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                            <ClipboardCheck size={18} /> View Inspection Report
                        </a>
                    </div>
                )}
            </div>

            {/* Progress Tracker */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Live Progress</h2>

                <div style={{ position: 'relative', maxWidth: '500px', margin: '0 auto' }}>
                    {/* Vertical Line */}
                    <div style={{
                        position: 'absolute',
                        left: '24px',
                        top: '20px',
                        bottom: '20px',
                        width: '2px',
                        background: 'var(--color-border)',
                        zIndex: 0
                    }} />

                    {/* Progress Bar Fill */}
                    <div style={{
                        position: 'absolute',
                        left: '24px',
                        top: '20px',
                        height: `${(fillToIndex / (STAGES.length - 1)) * 100}%`,
                        maxHeight: 'calc(100% - 40px)',
                        width: '2px',
                        background: 'var(--color-primary)',
                        zIndex: 0,
                        transition: 'height 1s ease'
                    }} />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {STAGES.map((stage, index) => {
                            const isCompleted = index <= fillToIndex;
                            const isActive = index === fillToIndex;
                            const Icon = stage.icon;

                            return (
                                <div key={stage.id} style={{ display: 'flex', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
                                    {/* Icon Circle */}
                                    <div style={{
                                        width: '50px', height: '50px', flexShrink: 0,
                                        borderRadius: '50%',
                                        background: isCompleted ? 'var(--color-primary)' : 'var(--color-bg-body)',
                                        border: `2px solid ${isCompleted ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: isCompleted ? 'white' : 'var(--color-text-muted)',
                                        boxShadow: isActive ? '0 0 0 4px rgba(50, 100, 255, 0.2)' : 'none',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <Icon size={24} />
                                    </div>

                                    {/* Text */}
                                    <div style={{ paddingTop: '0.25rem', opacity: isCompleted ? 1 : 0.5 }}>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: isCompleted ? 'var(--color-text-main)' : 'var(--color-text-muted)' }}>
                                            {stage.label}
                                        </h3>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                            {stage.desc}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Actions */}
            {currentStatus === 'ready' && (
                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <div style={{ padding: '1.5rem', background: '#dcfce7', color: '#166534', borderRadius: '8px', border: '1px solid #86efac', display: 'inline-block' }}>
                        <h3 style={{ marginBottom: '0.5rem' }}>Ready to Collect!</h3>
                        <p>Your vehicle is ready. Please visit reception to collect your keys.</p>
                        <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>Closing Time: 18:00</p>
                    </div>
                </div>
            )}
        </div>
    );
}
