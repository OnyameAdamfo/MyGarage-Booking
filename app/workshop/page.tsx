'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DB_TABLES, SALON_CONFIG, JOB_STATUSES } from '@/lib/config';
import { toast } from 'sonner';
import {
    Inbox, Search, Clock, Wrench, CheckCircle, Truck, FileText, User, Car, Plus,
    RefreshCw, Filter, ChevronRight, PoundSterling, AlertCircle, Phone
} from 'lucide-react';

/**
 * WORKSHOP LIVE VIEW - Owner's Command Center
 *
 * Shows in real-time:
 * - All active jobs in the workshop
 * - Which technician is working on what
 * - Parts being used and costs
 * - Expected completion times
 * - Running totals for each job
 *
 * The owner can check this on their phone anytime to see
 * exactly what's happening in the workshop.
 */

interface JobCard {
    id: string;
    created_at: string;
    customer_name: string;
    customer_phone: string;
    vehicle_reg: string;
    vehicle_make: string;
    vehicle_model: string;
    assigned_technician_name: string;
    job_description: string;
    status: keyof typeof JOB_STATUSES;
    estimated_completion: string;
    parts_total: number;
    labor_total: number;
    grand_total: number;
    customer_approved: boolean;
    access_token: string;
}

interface Staff {
    id: string;
    name: string;
    role: string;
}

export default function WorkshopPage() {
    const [jobs, setJobs] = useState<JobCard[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('active');
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        setRefreshing(true);

        // Fetch jobs
        let query = supabase
            .from(DB_TABLES.job_cards)
            .select('*')
            .order('created_at', { ascending: false });

        // Apply filter
        if (filter === 'active') {
            query = query.not('status', 'in', '("collected","invoiced")');
        } else if (filter !== 'all') {
            query = query.eq('status', filter);
        }

        const { data: jobsData } = await query;
        if (jobsData) {
            setJobs(jobsData as JobCard[]);
        }

        // Fetch staff
        const { data: staffData } = await supabase
            .from(DB_TABLES.staff)
            .select('*');
        if (staffData) {
            setStaff(staffData as Staff[]);
        }

        setLoading(false);
        setRefreshing(false);
    };

    useEffect(() => {
        fetchData();
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, [filter]);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'received': return <Inbox size={16} />;
            case 'diagnosed': return <Search size={16} />;
            case 'awaiting_approval': return <Clock size={16} />;
            case 'in_progress': return <Wrench size={16} />;
            case 'quality_check': return <CheckCircle size={16} />;
            case 'ready': return <Truck size={16} />;
            case 'collected': return <CheckCircle size={16} />;
            case 'invoiced': return <FileText size={16} />;
            default: return <Clock size={16} />;
        }
    };

    const getStatusInfo = (status: string) => {
        return JOB_STATUSES[status as keyof typeof JOB_STATUSES] || { label: status, color: '#6b7280' };
    };

    // Calculate totals
    const totalRevenue = jobs.reduce((sum, job) => sum + (job.grand_total || 0), 0);
    const activeJobs = jobs.filter(j => !['collected', 'invoiced'].includes(j.status)).length;
    const awaitingApproval = jobs.filter(j => j.status === 'awaiting_approval').length;

    if (loading) {
        return (
            <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Loading workshop...</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '1200px', padding: '1rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Workshop Live</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                        Real-time job tracking for {SALON_CONFIG.name}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                        onClick={fetchData}
                        className="btn"
                        style={{ border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        disabled={refreshing}
                    >
                        <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
                        Refresh
                    </button>
                    <Link href="/workshop/new" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                        <Plus size={16} /> New Job
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{activeJobs}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Active Jobs</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: '#f59e0b' }}>{awaitingApproval}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Awaiting Approval</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: '#22c55e' }}>
                        £{totalRevenue.toFixed(0)}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Total Value</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>{staff.length}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Technicians</div>
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {[
                    { id: 'active', label: 'Active Jobs' },
                    { id: 'received', label: 'Received' },
                    { id: 'awaiting_approval', label: 'Awaiting Approval' },
                    { id: 'in_progress', label: 'In Progress' },
                    { id: 'ready', label: 'Ready' },
                    { id: 'all', label: 'All Jobs' }
                ].map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={filter === f.id ? 'btn btn-primary' : 'btn'}
                        style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.85rem',
                            border: filter === f.id ? 'none' : '1px solid var(--color-border)'
                        }}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Jobs List */}
            {jobs.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <Wrench size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <p style={{ color: 'var(--color-text-muted)' }}>No jobs found. Create your first job card!</p>
                    <Link href="/workshop/new" className="btn btn-primary" style={{ marginTop: '1rem', textDecoration: 'none' }}>
                        <Plus size={16} style={{ marginRight: '0.5rem' }} /> Create Job
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {jobs.map((job) => {
                        const statusInfo = getStatusInfo(job.status);
                        return (
                            <Link
                                key={job.id}
                                href={`/workshop/${job.id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="glass-panel" style={{
                                    padding: '1.25rem',
                                    display: 'flex',
                                    gap: '1rem',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    borderLeft: `4px solid ${statusInfo.color}`
                                }}>
                                    {/* Vehicle Reg */}
                                    <div style={{
                                        background: '#fffef0',
                                        border: '2px solid #1a1a1a',
                                        borderRadius: '4px',
                                        padding: '0.5rem 0.75rem',
                                        fontWeight: 700,
                                        fontFamily: 'monospace',
                                        fontSize: '0.9rem',
                                        minWidth: '90px',
                                        textAlign: 'center'
                                    }}>
                                        {job.vehicle_reg}
                                    </div>

                                    {/* Job Info */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <span style={{ fontWeight: 600 }}>{job.customer_name}</span>
                                            {job.status === 'awaiting_approval' && !job.customer_approved && (
                                                <span style={{
                                                    background: '#fef3c7',
                                                    color: '#d97706',
                                                    fontSize: '0.7rem',
                                                    padding: '0.15rem 0.4rem',
                                                    borderRadius: '4px',
                                                    fontWeight: 600
                                                }}>
                                                    NEEDS APPROVAL
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                            <span><Car size={12} style={{ display: 'inline', marginRight: '0.25rem' }} />{job.vehicle_make} {job.vehicle_model}</span>
                                            {job.assigned_technician_name && (
                                                <span><User size={12} style={{ display: 'inline', marginRight: '0.25rem' }} />{job.assigned_technician_name}</span>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                            {job.job_description?.substring(0, 60)}{job.job_description?.length > 60 ? '...' : ''}
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'flex-end',
                                        gap: '0.5rem'
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.4rem',
                                            padding: '0.35rem 0.75rem',
                                            borderRadius: '99px',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            background: `${statusInfo.color}15`,
                                            color: statusInfo.color
                                        }}>
                                            {getStatusIcon(job.status)}
                                            {statusInfo.label}
                                        </div>
                                        <div style={{ fontWeight: 700, color: '#22c55e', fontSize: '1.1rem' }}>
                                            £{(job.grand_total || 0).toFixed(2)}
                                        </div>
                                    </div>

                                    <ChevronRight size={20} color="var(--color-text-muted)" />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Quick Stats Footer */}
            <div style={{
                marginTop: '2rem',
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                color: 'var(--color-text-muted)',
                textAlign: 'center'
            }}>
                Last updated: {new Date().toLocaleTimeString('en-GB')} • Auto-refreshes every 30 seconds
            </div>

            {/* Admin Link */}
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <Link href="/dashboard" style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>
                    Back to Dashboard →
                </Link>
            </div>
        </div>
    );
}
