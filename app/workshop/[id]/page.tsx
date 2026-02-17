'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DB_TABLES, SALON_CONFIG, JOB_STATUSES, LABOR_RATES } from '@/lib/config';
import { toast } from 'sonner';
import {
    ArrowLeft, Car, User, Wrench, Calendar, Save, Plus, Trash2, Phone,
    Package, Clock, PoundSterling, Send, CheckCircle, ExternalLink, Copy
} from 'lucide-react';

interface JobCard {
    id: string;
    created_at: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    vehicle_reg: string;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year: string;
    vehicle_mileage: number;
    assigned_technician_id: string;
    assigned_technician_name: string;
    job_description: string;
    diagnosis_notes: string;
    customer_requests: string;
    status: string;
    estimated_completion: string;
    parts_total: number;
    labor_total: number;
    discount_amount: number;
    vat_rate: number;
    grand_total: number;
    customer_approved: boolean;
    access_token: string;
}

interface JobPart {
    id: string;
    part_name: string;
    part_number: string;
    supplier: string;
    quantity: number;
    cost_price: number;
    sell_price: number;
    line_total: number;
    status: string;
}

interface JobLabor {
    id: string;
    description: string;
    technician_name: string;
    hours: number;
    hourly_rate: number;
    line_total: number;
    work_date: string;
}

interface Staff {
    id: string;
    name: string;
    role: string;
}

export default function JobDetailPage() {
    const params = useParams();
    const jobId = params.id as string;

    const [job, setJob] = useState<JobCard | null>(null);
    const [parts, setParts] = useState<JobPart[]>([]);
    const [labor, setLabor] = useState<JobLabor[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form states
    const [showPartForm, setShowPartForm] = useState(false);
    const [showLaborForm, setShowLaborForm] = useState(false);
    const [newPart, setNewPart] = useState({ part_name: '', part_number: '', supplier: '', quantity: 1, cost_price: 0, sell_price: 0 });
    const [newLabor, setNewLabor] = useState({ description: '', hours: 1, hourly_rate: LABOR_RATES.standard });

    const fetchData = async () => {
        // Fetch job
        const { data: jobData } = await supabase
            .from(DB_TABLES.job_cards)
            .select('*')
            .eq('id', jobId)
            .single();

        if (jobData) {
            setJob(jobData as JobCard);
        }

        // Fetch parts
        const { data: partsData } = await supabase
            .from(DB_TABLES.job_parts)
            .select('*')
            .eq('job_id', jobId)
            .order('created_at');

        if (partsData) {
            setParts(partsData as JobPart[]);
        }

        // Fetch labor
        const { data: laborData } = await supabase
            .from(DB_TABLES.job_labor)
            .select('*')
            .eq('job_id', jobId)
            .order('created_at');

        if (laborData) {
            setLabor(laborData as JobLabor[]);
        }

        // Fetch staff
        const { data: staffData } = await supabase
            .from(DB_TABLES.staff)
            .select('*');

        if (staffData) {
            setStaff(staffData as Staff[]);
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [jobId]);

    // Calculate totals
    const partsTotal = parts.reduce((sum, p) => sum + (p.line_total || 0), 0);
    const laborTotal = labor.reduce((sum, l) => sum + (l.line_total || 0), 0);
    const subtotal = partsTotal + laborTotal - (job?.discount_amount || 0);
    const vatAmount = subtotal * ((job?.vat_rate || 20) / 100);
    const grandTotal = subtotal + vatAmount;

    // Update job totals in database
    const updateTotals = async () => {
        await supabase
            .from(DB_TABLES.job_cards)
            .update({
                parts_total: partsTotal,
                labor_total: laborTotal,
                grand_total: grandTotal
            })
            .eq('id', jobId);
    };

    useEffect(() => {
        if (job) {
            updateTotals();
        }
    }, [partsTotal, laborTotal]);

    const handleAddPart = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const { error } = await supabase
            .from(DB_TABLES.job_parts)
            .insert({
                job_id: jobId,
                ...newPart,
                added_by: job?.assigned_technician_name || 'Unknown'
            });

        if (error) {
            toast.error('Failed to add part');
        } else {
            toast.success('Part added');
            setNewPart({ part_name: '', part_number: '', supplier: '', quantity: 1, cost_price: 0, sell_price: 0 });
            setShowPartForm(false);
            fetchData();
        }

        setSaving(false);
    };

    const handleAddLabor = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const { error } = await supabase
            .from(DB_TABLES.job_labor)
            .insert({
                job_id: jobId,
                ...newLabor,
                technician_name: job?.assigned_technician_name || 'Unknown',
                work_date: new Date().toISOString().split('T')[0]
            });

        if (error) {
            toast.error('Failed to add labor');
        } else {
            toast.success('Labor added');
            setNewLabor({ description: '', hours: 1, hourly_rate: LABOR_RATES.standard });
            setShowLaborForm(false);
            fetchData();
        }

        setSaving(false);
    };

    const handleDeletePart = async (partId: string) => {
        if (!confirm('Remove this part?')) return;

        await supabase.from(DB_TABLES.job_parts).delete().eq('id', partId);
        toast.success('Part removed');
        fetchData();
    };

    const handleDeleteLabor = async (laborId: string) => {
        if (!confirm('Remove this labor entry?')) return;

        await supabase.from(DB_TABLES.job_labor).delete().eq('id', laborId);
        toast.success('Labor removed');
        fetchData();
    };

    const handleStatusChange = async (newStatus: string) => {
        await supabase
            .from(DB_TABLES.job_cards)
            .update({ status: newStatus })
            .eq('id', jobId);

        toast.success(`Status updated to ${JOB_STATUSES[newStatus as keyof typeof JOB_STATUSES]?.label || newStatus}`);
        fetchData();
    };

    const handleSaveDiagnosis = async () => {
        setSaving(true);
        const diagnosisEl = document.getElementById('diagnosis_notes') as HTMLTextAreaElement;

        await supabase
            .from(DB_TABLES.job_cards)
            .update({ diagnosis_notes: diagnosisEl.value })
            .eq('id', jobId);

        toast.success('Diagnosis saved');
        setSaving(false);
        fetchData();
    };

    const getCustomerLink = () => {
        if (typeof window === 'undefined') return '';
        return `${window.location.origin}/my-job/${job?.access_token}`;
    };

    const copyCustomerLink = () => {
        navigator.clipboard.writeText(getCustomerLink());
        toast.success('Link copied! Send this to the customer.');
    };

    const sendWhatsAppUpdate = () => {
        const msg = `Hi ${job?.customer_name}, here's a link to track your job at ${SALON_CONFIG.name}:\n\n${getCustomerLink()}\n\nYou can see all parts, labor and costs in real-time. Current total: £${grandTotal.toFixed(2)}`;
        window.open(`https://wa.me/${job?.customer_phone?.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    if (loading || !job) {
        return (
            <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Loading job...</p>
            </div>
        );
    }

    const statusInfo = JOB_STATUSES[job.status as keyof typeof JOB_STATUSES] || { label: job.status, color: '#6b7280' };

    return (
        <div className="container" style={{ maxWidth: '1200px', padding: '1rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <Link href="/workshop" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', textDecoration: 'none', marginBottom: '1rem' }}>
                    <ArrowLeft size={16} /> Back to Workshop
                </Link>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            background: '#fffef0',
                            border: '3px solid #1a1a1a',
                            borderRadius: '8px',
                            padding: '0.75rem 1.25rem',
                            fontWeight: 800,
                            fontSize: '1.5rem',
                            letterSpacing: '0.05em',
                            fontFamily: 'monospace'
                        }}>
                            {job.vehicle_reg}
                        </div>
                        <div>
                            <h1 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{job.customer_name}</h1>
                            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                                {job.vehicle_make} {job.vehicle_model} {job.vehicle_year}
                            </div>
                        </div>
                    </div>

                    {/* Status Selector */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <select
                            value={job.status}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            style={{
                                padding: '0.75rem 1rem',
                                borderRadius: 'var(--radius-sm)',
                                border: `2px solid ${statusInfo.color}`,
                                background: `${statusInfo.color}15`,
                                color: statusInfo.color,
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            {Object.entries(JOB_STATUSES).map(([key, val]) => (
                                <option key={key} value={key}>{val.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Customer Link Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #dbeafe, #e0e7ff)',
                border: '1px solid #93c5fd',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem',
                marginBottom: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <div>
                    <div style={{ fontWeight: 600, color: '#1e40af', marginBottom: '0.25rem' }}>Customer Tracking Link</div>
                    <div style={{ fontSize: '0.85rem', color: '#3b82f6' }}>
                        Send this to {job.customer_name} so they can see all costs in real-time
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={copyCustomerLink} className="btn" style={{ border: '1px solid #3b82f6', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Copy size={16} /> Copy Link
                    </button>
                    <button onClick={sendWhatsAppUpdate} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Send size={16} /> WhatsApp
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                {/* Left Column - Parts & Labor */}
                <div>
                    {/* Diagnosis Notes */}
                    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Wrench size={18} /> Diagnosis & Work Notes
                        </h2>
                        <textarea
                            id="diagnosis_notes"
                            defaultValue={job.diagnosis_notes || ''}
                            placeholder="Add diagnosis notes, findings, recommendations..."
                            rows={4}
                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', resize: 'vertical' }}
                        />
                        <button onClick={handleSaveDiagnosis} className="btn btn-primary" disabled={saving}>
                            Save Notes
                        </button>
                    </div>

                    {/* Parts */}
                    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Package size={18} /> Parts ({parts.length})
                            </h2>
                            <button onClick={() => setShowPartForm(!showPartForm)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                                <Plus size={14} style={{ marginRight: '0.25rem' }} /> Add Part
                            </button>
                        </div>

                        {/* Add Part Form */}
                        {showPartForm && (
                            <form onSubmit={handleAddPart} style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', border: '1px solid var(--color-border)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <input
                                        placeholder="Part name *"
                                        value={newPart.part_name}
                                        onChange={(e) => setNewPart({ ...newPart, part_name: e.target.value })}
                                        required
                                        style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                    />
                                    <input
                                        placeholder="Part number"
                                        value={newPart.part_number}
                                        onChange={(e) => setNewPart({ ...newPart, part_number: e.target.value })}
                                        style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                    />
                                    <input
                                        placeholder="Supplier"
                                        value={newPart.supplier}
                                        onChange={(e) => setNewPart({ ...newPart, supplier: e.target.value })}
                                        style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Qty</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={newPart.quantity}
                                            onChange={(e) => setNewPart({ ...newPart, quantity: parseInt(e.target.value) || 1 })}
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Cost (your price)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newPart.cost_price}
                                            onChange={(e) => setNewPart({ ...newPart, cost_price: parseFloat(e.target.value) || 0 })}
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Sell Price *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newPart.sell_price}
                                            onChange={(e) => setNewPart({ ...newPart, sell_price: parseFloat(e.target.value) || 0 })}
                                            required
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        />
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={saving}>Add</button>
                                </div>
                            </form>
                        )}

                        {/* Parts List */}
                        {parts.length === 0 ? (
                            <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem' }}>No parts added yet</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {parts.map((part) => (
                                    <div key={part.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'white', border: '1px solid var(--color-border)', borderRadius: '4px' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 500 }}>{part.part_name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                                {part.part_number && `#${part.part_number} • `}
                                                Qty: {part.quantity} × £{part.sell_price.toFixed(2)}
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: 600, color: '#22c55e' }}>£{part.line_total.toFixed(2)}</div>
                                        <button onClick={() => handleDeletePart(part.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                <div style={{ textAlign: 'right', fontWeight: 600, paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                                    Parts Total: £{partsTotal.toFixed(2)}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Labor */}
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={18} /> Labor ({labor.length})
                            </h2>
                            <button onClick={() => setShowLaborForm(!showLaborForm)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                                <Plus size={14} style={{ marginRight: '0.25rem' }} /> Add Labor
                            </button>
                        </div>

                        {/* Add Labor Form */}
                        {showLaborForm && (
                            <form onSubmit={handleAddLabor} style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', border: '1px solid var(--color-border)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Description *</label>
                                        <input
                                            placeholder="e.g. Brake pad replacement"
                                            value={newLabor.description}
                                            onChange={(e) => setNewLabor({ ...newLabor, description: e.target.value })}
                                            required
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Hours</label>
                                        <input
                                            type="number"
                                            step="0.25"
                                            min="0.25"
                                            value={newLabor.hours}
                                            onChange={(e) => setNewLabor({ ...newLabor, hours: parseFloat(e.target.value) || 1 })}
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Rate £/hr</label>
                                        <select
                                            value={newLabor.hourly_rate}
                                            onChange={(e) => setNewLabor({ ...newLabor, hourly_rate: parseFloat(e.target.value) })}
                                            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                                        >
                                            <option value={LABOR_RATES.standard}>Standard (£{LABOR_RATES.standard})</option>
                                            <option value={LABOR_RATES.diagnostic}>Diagnostic (£{LABOR_RATES.diagnostic})</option>
                                            <option value={LABOR_RATES.specialist}>Specialist (£{LABOR_RATES.specialist})</option>
                                        </select>
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={saving}>Add</button>
                                </div>
                            </form>
                        )}

                        {/* Labor List */}
                        {labor.length === 0 ? (
                            <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem' }}>No labor added yet</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {labor.map((l) => (
                                    <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'white', border: '1px solid var(--color-border)', borderRadius: '4px' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 500 }}>{l.description}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                                {l.hours}h × £{l.hourly_rate}/hr • {l.technician_name}
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: 600, color: '#22c55e' }}>£{l.line_total.toFixed(2)}</div>
                                        <button onClick={() => handleDeleteLabor(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                <div style={{ textAlign: 'right', fontWeight: 600, paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                                    Labor Total: £{laborTotal.toFixed(2)}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Summary & Customer Info */}
                <div>
                    {/* Invoice Summary */}
                    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem', position: 'sticky', top: '1rem' }}>
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <PoundSterling size={18} /> Invoice Summary
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Parts</span>
                                <span>£{partsTotal.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Labor</span>
                                <span>£{laborTotal.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                                <span>Discount</span>
                                <span>-£{(job.discount_amount || 0).toFixed(2)}</span>
                            </div>
                            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Subtotal</span>
                                <span>£{subtotal.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                                <span>VAT ({job.vat_rate || 20}%)</span>
                                <span>£{vatAmount.toFixed(2)}</span>
                            </div>
                            <hr style={{ border: 'none', borderTop: '2px solid var(--color-border)' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 700 }}>
                                <span>Total</span>
                                <span style={{ color: '#22c55e' }}>£{grandTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        {/* Approval Status */}
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: job.customer_approved ? '#dcfce7' : '#fef3c7',
                            border: `1px solid ${job.customer_approved ? '#22c55e' : '#f59e0b'}`
                        }}>
                            {job.customer_approved ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#22c55e' }}>
                                    <CheckCircle size={18} />
                                    <span style={{ fontWeight: 600 }}>Customer Approved</span>
                                </div>
                            ) : (
                                <div>
                                    <div style={{ fontWeight: 600, color: '#d97706', marginBottom: '0.5rem' }}>Awaiting Customer Approval</div>
                                    <div style={{ fontSize: '0.85rem', color: '#a16207' }}>
                                        Send the tracking link to the customer so they can approve the work.
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <User size={18} /> Customer
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div>
                                <div style={{ fontWeight: 600 }}>{job.customer_name}</div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{job.customer_phone}</div>
                                {job.customer_email && <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{job.customer_email}</div>}
                            </div>
                            <button
                                onClick={() => window.open(`tel:${job.customer_phone}`, '_blank')}
                                className="btn"
                                style={{ width: '100%', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            >
                                <Phone size={16} /> Call Customer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
