'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DB_TABLES, SALON_CONFIG, JOB_STATUSES } from '@/lib/config';
import { toast } from 'sonner';
import {
    Car, User, Wrench, Package, Clock, PoundSterling, CheckCircle, Phone,
    AlertCircle, FileText, RefreshCw, MessageCircle
} from 'lucide-react';
import SignatureCapture from '@/components/SignatureCapture';

/**
 * CUSTOMER JOB VIEW - Full Transparency
 *
 * This is what the customer sees when they access their job via the unique link.
 * They can see:
 * - Current job status
 * - All parts being used with costs
 * - All labor charges
 * - Running total
 * - Sign to approve work
 *
 * NO SURPRISES - They see exactly what they'll pay before it's done.
 */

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
    approved_at: string;
    access_token: string;
}

interface JobPart {
    id: string;
    part_name: string;
    part_number: string;
    quantity: number;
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
}

export default function CustomerJobPage() {
    const params = useParams();
    const token = params.token as string;

    const [job, setJob] = useState<JobCard | null>(null);
    const [parts, setParts] = useState<JobPart[]>([]);
    const [labor, setLabor] = useState<JobLabor[]>([]);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [showSignature, setShowSignature] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        setRefreshing(true);

        // Fetch job by token
        const { data: jobData, error } = await supabase
            .from(DB_TABLES.job_cards)
            .select('*')
            .eq('access_token', token)
            .single();

        if (error || !jobData) {
            setNotFound(true);
            setLoading(false);
            return;
        }

        setJob(jobData as JobCard);

        // Fetch parts
        const { data: partsData } = await supabase
            .from(DB_TABLES.job_parts)
            .select('*')
            .eq('job_id', jobData.id)
            .order('created_at');

        if (partsData) {
            setParts(partsData as JobPart[]);
        }

        // Fetch labor
        const { data: laborData } = await supabase
            .from(DB_TABLES.job_labor)
            .select('*')
            .eq('job_id', jobData.id)
            .order('created_at');

        if (laborData) {
            setLabor(laborData as JobLabor[]);
        }

        setLoading(false);
        setRefreshing(false);
    };

    useEffect(() => {
        fetchData();
        // Auto-refresh every 60 seconds
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [token]);

    const handleApprove = async (signatureData: string, signerName: string) => {
        if (!job) return;

        // Save signature
        await supabase.from(DB_TABLES.signatures).insert({
            appointment_id: job.id,
            signer_name: signerName,
            signature_data: signatureData,
            purpose: 'work_authorization'
        });

        // Update job as approved
        await supabase
            .from(DB_TABLES.job_cards)
            .update({
                customer_approved: true,
                approved_at: new Date().toISOString(),
                approval_signature: signatureData,
                status: job.status === 'awaiting_approval' ? 'in_progress' : job.status
            })
            .eq('id', job.id);

        toast.success('Work approved! The garage will begin shortly.');
        setShowSignature(false);
        fetchData();
    };

    // Calculate totals
    const partsTotal = parts.reduce((sum, p) => sum + (p.line_total || 0), 0);
    const laborTotal = labor.reduce((sum, l) => sum + (l.line_total || 0), 0);
    const subtotal = partsTotal + laborTotal - (job?.discount_amount || 0);
    const vatAmount = subtotal * ((job?.vat_rate || 20) / 100);
    const grandTotal = subtotal + vatAmount;

    if (loading) {
        return (
            <div className="container" style={{ maxWidth: '600px', padding: '3rem', textAlign: 'center' }}>
                <p>Loading your job details...</p>
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="container" style={{ maxWidth: '600px', padding: '3rem', textAlign: 'center' }}>
                <AlertCircle size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                <h1>Job Not Found</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>
                    This link may be invalid or the job may have been removed.
                </p>
                <Link href="/" className="btn btn-primary" style={{ marginTop: '1rem', textDecoration: 'none' }}>
                    Go Home
                </Link>
            </div>
        );
    }

    if (!job) return null;

    const statusInfo = JOB_STATUSES[job.status as keyof typeof JOB_STATUSES] || { label: job.status, color: '#6b7280' };

    // Progress steps
    const statuses = ['received', 'diagnosed', 'awaiting_approval', 'in_progress', 'quality_check', 'ready'];
    const currentIndex = statuses.indexOf(job.status);

    return (
        <div className="container" style={{ maxWidth: '600px', padding: '1.5rem' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{
                    display: 'inline-block',
                    background: '#fffef0',
                    border: '3px solid #1a1a1a',
                    borderRadius: '8px',
                    padding: '0.75rem 1.5rem',
                    fontWeight: 800,
                    fontSize: '1.75rem',
                    letterSpacing: '0.05em',
                    fontFamily: 'monospace',
                    marginBottom: '1rem'
                }}>
                    {job.vehicle_reg}
                </div>
                <h1 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
                    {job.vehicle_make} {job.vehicle_model}
                </h1>
                <p style={{ color: 'var(--color-text-muted)' }}>
                    Hi {job.customer_name.split(' ')[0]}, here&apos;s your job status
                </p>
            </div>

            {/* Status Badge */}
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '1.5rem'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '99px',
                    background: `${statusInfo.color}15`,
                    color: statusInfo.color,
                    fontWeight: 600,
                    fontSize: '1.1rem'
                }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusInfo.color }} />
                    {statusInfo.label}
                </div>
            </div>

            {/* Progress Bar */}
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    {statuses.slice(0, 6).map((s, i) => {
                        const isCompleted = i <= currentIndex;
                        const isCurrent = i === currentIndex;
                        return (
                            <div
                                key={s}
                                style={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    background: isCompleted ? '#22c55e' : '#e5e7eb',
                                    border: isCurrent ? '3px solid #22c55e' : 'none',
                                    boxShadow: isCurrent ? '0 0 0 4px rgba(34, 197, 94, 0.2)' : 'none'
                                }}
                            />
                        );
                    })}
                </div>
                <div style={{
                    height: 4,
                    background: '#e5e7eb',
                    borderRadius: '2px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: `${((currentIndex + 1) / 6) * 100}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #22c55e, #10b981)',
                        transition: 'width 0.5s'
                    }} />
                </div>
            </div>

            {/* Refresh Button */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <button
                    onClick={fetchData}
                    className="btn"
                    style={{ border: '1px solid var(--color-border)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    disabled={refreshing}
                >
                    <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
                    Refresh
                </button>
            </div>

            {/* Diagnosis Notes */}
            {job.diagnosis_notes && (
                <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Wrench size={16} /> Technician&apos;s Notes
                    </h2>
                    <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--color-text-muted)', margin: 0 }}>
                        {job.diagnosis_notes}
                    </p>
                </div>
            )}

            {/* Parts List */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package size={16} /> Parts Required ({parts.length})
                </h2>

                {parts.length === 0 ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No parts added yet</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {parts.map((part) => (
                            <div key={part.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                                <div>
                                    <div style={{ fontWeight: 500 }}>{part.part_name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                        Qty: {part.quantity} × £{part.sell_price.toFixed(2)}
                                    </div>
                                </div>
                                <div style={{ fontWeight: 600 }}>£{part.line_total.toFixed(2)}</div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', fontWeight: 600 }}>
                            <span>Parts Total</span>
                            <span>£{partsTotal.toFixed(2)}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Labor List */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={16} /> Labor ({labor.length})
                </h2>

                {labor.length === 0 ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No labor added yet</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {labor.map((l) => (
                            <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                                <div>
                                    <div style={{ fontWeight: 500 }}>{l.description}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                        {l.hours}h × £{l.hourly_rate}/hr
                                    </div>
                                </div>
                                <div style={{ fontWeight: 600 }}>£{l.line_total.toFixed(2)}</div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', fontWeight: 600 }}>
                            <span>Labor Total</span>
                            <span>£{laborTotal.toFixed(2)}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Invoice Summary */}
            <div className="glass-panel" style={{
                padding: '1.5rem',
                marginBottom: '1.5rem',
                background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                border: '2px solid #22c55e'
            }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <PoundSterling size={16} /> Your Bill
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Parts</span>
                        <span>£{partsTotal.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Labor</span>
                        <span>£{laborTotal.toFixed(2)}</span>
                    </div>
                    {(job.discount_amount || 0) > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#22c55e' }}>
                            <span>Discount</span>
                            <span>-£{job.discount_amount.toFixed(2)}</span>
                        </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                        <span>VAT ({job.vat_rate || 20}%)</span>
                        <span>£{vatAmount.toFixed(2)}</span>
                    </div>
                    <hr style={{ border: 'none', borderTop: '2px solid #22c55e', margin: '0.5rem 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: 700 }}>
                        <span>Total</span>
                        <span style={{ color: '#16a34a' }}>£{grandTotal.toFixed(2)}</span>
                    </div>
                </div>

                <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#16a34a' }}>
                    This total updates in real-time as work progresses. No surprises!
                </p>
            </div>

            {/* Approval Section */}
            {!job.customer_approved && (job.status === 'diagnosed' || job.status === 'awaiting_approval') && (
                <div className="glass-panel" style={{
                    padding: '1.5rem',
                    marginBottom: '1.5rem',
                    background: '#fffbeb',
                    border: '2px solid #f59e0b'
                }}>
                    <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: '#d97706' }}>
                        <AlertCircle size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                        Approval Required
                    </h2>
                    <p style={{ fontSize: '0.9rem', color: '#a16207', marginBottom: '1rem' }}>
                        Please review the costs above and approve to proceed with the work.
                    </p>

                    {!showSignature ? (
                        <button
                            onClick={() => setShowSignature(true)}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            Approve Work & Sign
                        </button>
                    ) : (
                        <SignatureCapture
                            onSave={handleApprove}
                            onCancel={() => setShowSignature(false)}
                            title="Approve Work"
                            description={`I authorize ${SALON_CONFIG.name} to proceed with the work described above for an estimated total of £${grandTotal.toFixed(2)}`}
                        />
                    )}
                </div>
            )}

            {/* Already Approved */}
            {job.customer_approved && (
                <div className="glass-panel" style={{
                    padding: '1.5rem',
                    marginBottom: '1.5rem',
                    background: '#dcfce7',
                    border: '2px solid #22c55e',
                    textAlign: 'center'
                }}>
                    <CheckCircle size={32} color="#22c55e" style={{ marginBottom: '0.5rem' }} />
                    <h3 style={{ color: '#16a34a', marginBottom: '0.25rem' }}>Work Approved</h3>
                    <p style={{ fontSize: '0.9rem', color: '#16a34a', margin: 0 }}>
                        Approved on {new Date(job.approved_at).toLocaleDateString('en-GB')}
                    </p>
                </div>
            )}

            {/* Contact Garage */}
            <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Questions?</h2>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a
                        href={`tel:${SALON_CONFIG.phone}`}
                        className="btn"
                        style={{ border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                    >
                        <Phone size={16} /> Call Us
                    </a>
                    <a
                        href={`https://wa.me/${SALON_CONFIG.whatsapp}?text=Hi, I have a question about my job ${job.vehicle_reg}`}
                        target="_blank"
                        className="btn btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                    >
                        <MessageCircle size={16} /> WhatsApp
                    </a>
                </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <p>{SALON_CONFIG.name}</p>
                <p>{SALON_CONFIG.address}</p>
                <p style={{ marginTop: '0.5rem' }}>Auto-updates every minute • Last updated: {new Date().toLocaleTimeString('en-GB')}</p>
            </div>
        </div>
    );
}
