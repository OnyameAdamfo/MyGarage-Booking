import React from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export const revalidate = 0;

const TrafficLightIcon = ({ status }: { status: string }) => {
    let color = '#d1d5db';
    let label = 'N/A';

    if (status === 'green') { color = '#22c55e'; label = 'Passed'; }
    if (status === 'amber') { color = '#f59e0b'; label = 'Advisory'; }
    if (status === 'red') { color = '#ef4444'; label = 'Action Required'; }

    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.25rem 0.75rem', borderRadius: '100px',
            backgroundColor: `${color}20`, color: color,
            fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase'
        }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: color }} />
            {label}
        </span>
    );
};

export default async function DVI_CustomerView({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    // Fetch DVI
    const { data: dvi } = await supabase
        .from('garage_dvi')
        .select(`*, garage_appointments(car_reg, car_make, client_name)`)
        .eq('appointment_id', id)
        .single();

    if (!dvi) return <div className="container">Inspection not found or not ready.</div>;

    const appointment = dvi.garage_appointments as any;
    const inspectionData = dvi.inspection_data as any[];

    // Calculate Summary
    const redItems = inspectionData.flatMap(cat => cat.items).filter((i: any) => i.status === 'red');
    const amberItems = inspectionData.flatMap(cat => cat.items).filter((i: any) => i.status === 'amber');

    return (
        <div className="container" style={{ paddingBottom: '6rem', maxWidth: '800px' }}>
            {/* Header */}
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Vehicle Health Check</h1>
                <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#ffcc00', color: 'black', fontWeight: 800, borderRadius: '4px', marginTop: '0.5rem' }}>
                    {appointment.car_reg}
                </div>
                <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>
                    Inspected by {dvi.technician_name} on {new Date(dvi.created_at).toLocaleDateString()}
                </p>
            </div>

            {/* Alert Box for Red Items */}
            {redItems.length > 0 && (
                <div style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#b91c1c', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        ⚠️ Urgent Attention Needed
                    </h2>
                    <p>We found {redItems.length} items that failed inspection. Please review below.</p>
                </div>
            )}

            {/* Inspection List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {inspectionData.map((cat, catIdx) => (
                    <div key={catIdx} className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ background: 'var(--color-bg-body)', padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', fontWeight: 700 }}>
                            {cat.category}
                        </div>
                        <div>
                            {cat.items.map((item: any, itemIdx: number) => (
                                <div key={itemIdx} style={{
                                    padding: '1rem 1.5rem',
                                    borderBottom: '1px solid var(--color-border)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    background: item.status === 'red' ? '#fff1f2' : (item.status === 'amber' ? '#fffbeb' : 'white')
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{item.name}</div>
                                        {item.notes && <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>Notes: {item.notes}</div>}
                                    </div>
                                    <TrafficLightIcon status={item.status} />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div style={{ marginTop: '3rem', textAlign: 'center', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                    href={`https://wa.me/447900000000?text=I've%20viewed%20the%20report%20for%20${appointment.car_reg}.%20Please%20proceed%20with%20repairs.`}
                    target="_blank"
                    className="btn btn-primary"
                >
                    ✅ Authorise Repairs via WhatsApp
                </a>
                <a
                    href={`https://wa.me/447900000000?text=I've%20viewed%20the%20report%20for%20${appointment.car_reg}.%20Call%20me%20to%20discuss.`}
                    target="_blank"
                    className="btn"
                    style={{ border: '1px solid var(--color-border)' }}
                >
                    📞 Call to Discuss
                </a>
            </div>
        </div>
    );
}
