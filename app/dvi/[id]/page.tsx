'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { CheckCircle, AlertTriangle, XCircle, Camera, Save, Send } from 'lucide-react';
import Link from 'next/link';

// Simple "Traffic Light" component
const TrafficLight = ({ status, onClick }: { status: string, onClick: (s: string) => void }) => (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
            onClick={() => onClick('green')}
            style={{
                width: 30, height: 30, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: status === 'green' ? '#22c55e' : '#dcfce7',
                boxShadow: status === 'green' ? '0 0 0 2px white, 0 0 0 4px #22c55e' : 'none'
            }}
            title="Pass"
        />
        <button
            onClick={() => onClick('amber')}
            style={{
                width: 30, height: 30, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: status === 'amber' ? '#f59e0b' : '#fef3c7',
                boxShadow: status === 'amber' ? '0 0 0 2px white, 0 0 0 4px #f59e0b' : 'none'
            }}
            title="Advisory"
        />
        <button
            onClick={() => onClick('red')}
            style={{
                width: 30, height: 30, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: status === 'red' ? '#ef4444' : '#fee2e2',
                boxShadow: status === 'red' ? '0 0 0 2px white, 0 0 0 4px #ef4444' : 'none'
            }}
            title="Fail / Urgent"
        />
    </div>
);

const INSPECTION_TEMPLATE = [
    { category: 'Tyres', items: ['NSF Tyre', 'OSF Tyre', 'NSR Tyre', 'OSR Tyre'] },
    { category: 'Brakes', items: ['Front Pads', 'Front Discs', 'Rear Pads', 'Rear Discs', 'Brake Fluid'] },
    { category: 'Under Bonnet', items: ['Oil Level', 'Coolant', 'Washer Fluid', 'Drive Belts', 'Battery'] },
    { category: 'Lights', items: ['Headlights', 'Brake Lights', 'Indicators', 'Reverse Light'] },
];

export default function DVI_Editor({ params }: { params: Promise<{ id: string }> }) {
    const [id, setId] = useState<string>('');
    useEffect(() => {
        params.then(p => setId(p.id));
    }, [params]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [appointment, setAppointment] = useState<any>(null);
    const [inspectionData, setInspectionData] = useState<any[]>([]);

    useEffect(() => {
        if (!id) return;

        const fetchDVI = async () => {
            try {
                const { data: appt } = await supabase.from('garage_appointments').select('*').eq('id', id).single();
                setAppointment(appt);

                const { data: dvi } = await supabase.from('garage_dvi').select('*').eq('appointment_id', id).single();

                if (dvi) {
                    setInspectionData(dvi.inspection_data);
                } else {
                    const initial = INSPECTION_TEMPLATE.map(cat => ({
                        category: cat.category,
                        items: cat.items.map(name => ({ name, status: 'green', notes: '' }))
                    }));
                    setInspectionData(initial);
                }
            } catch {
                toast.error('Failed to load inspection data');
            }
            setLoading(false);
        };
        fetchDVI();
    }, [id]);

    const updateItem = (catIndex: number, itemIndex: number, field: string, value: any) => {
        const newData = [...inspectionData];
        newData[catIndex].items[itemIndex][field] = value;
        setInspectionData(newData);
    };

    const saveDVI = async () => {
        setSaving(true);
        try {
            // Check if a DVI record already exists for this appointment
            const { data: existing } = await supabase.from('garage_dvi').select('id').eq('appointment_id', id).single();

            if (existing) {
                const { error } = await supabase.from('garage_dvi').update({
                    inspection_data: inspectionData,
                    status: 'draft',
                    technician_name: 'Tech App'
                }).eq('id', existing.id);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('garage_dvi').insert({
                    appointment_id: id,
                    inspection_data: inspectionData,
                    status: 'draft',
                    technician_name: 'Tech App'
                });
                if (error) throw error;
            }

            toast.success('Inspection saved!');
        } catch {
            toast.error('Failed to save inspection. Please try again.');
        }
        setSaving(false);
    };

    if (loading) return <div className="container">Loading Inspection...</div>;
    if (!appointment) return <div className="container">Booking not found.</div>;

    return (
        <div className="container" style={{ paddingBottom: '6rem', maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Digital Inspection</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>{appointment.car_reg} &bull; {appointment.car_make}</p>
                </div>
                <Link href="/dashboard" className="btn btn-ghost">Close</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {inspectionData.map((cat, catIdx) => (
                    <div key={catIdx} className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                            {cat.category}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {cat.items.map((item: any, itemIdx: number) => (
                                <div key={itemIdx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{item.name}</div>
                                        <input
                                            placeholder="Add notes..."
                                            value={item.notes}
                                            onChange={(e) => updateItem(catIdx, itemIdx, 'notes', e.target.value)}
                                            style={{
                                                width: '100%', border: 'none', background: 'transparent',
                                                fontSize: '0.9rem', color: 'var(--color-text-muted)',
                                                borderBottom: '1px dashed #ddd'
                                            }}
                                        />
                                    </div>
                                    <TrafficLight
                                        status={item.status}
                                        onClick={(s) => updateItem(catIdx, itemIdx, 'status', s)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Actions */}
            <div style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                padding: '1rem', background: 'var(--color-bg-surface)', borderTop: '1px solid var(--color-border)',
                display: 'flex', gap: '1rem', justifyContent: 'center'
            }}>
                <button className="btn" onClick={saveDVI} disabled={saving} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', border: '1px solid var(--color-border)' }}>
                    <Save size={18} /> {saving ? 'Saving...' : 'Save Draft'}
                </button>
                <button className="btn btn-primary" disabled={saving} onClick={() => {
                    saveDVI().then(() => {
                        const baseUrl = window.location.origin;
                        const msg = `Hi ${appointment.client_name}, your vehicle health check is ready. Please view it here: ${baseUrl}/dvi/view/${id}`;
                        window.open(`https://wa.me/${appointment.client_phone?.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                    });
                }} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Send size={18} /> Send to Customer via WhatsApp
                </button>
            </div>
        </div>
    );
}
