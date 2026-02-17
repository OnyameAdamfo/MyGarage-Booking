'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DB_TABLES, SALON_CONFIG } from '@/lib/config';
import { toast } from 'sonner';
import { ArrowLeft, Car, User, Wrench, Calendar, Save } from 'lucide-react';

interface Staff {
    id: string;
    name: string;
    role: string;
}

export default function NewJobPage() {
    const router = useRouter();
    const [staff, setStaff] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        vehicle_reg: '',
        vehicle_make: '',
        vehicle_model: '',
        vehicle_year: '',
        vehicle_mileage: '',
        assigned_technician_id: '',
        job_description: '',
        customer_requests: '',
        estimated_completion: ''
    });

    useEffect(() => {
        const fetchStaff = async () => {
            const { data } = await supabase
                .from(DB_TABLES.staff)
                .select('*')
                .order('name');
            if (data) {
                setStaff(data as Staff[]);
            }
        };
        fetchStaff();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Find technician name
            const technician = staff.find(s => s.id === formData.assigned_technician_id);

            const { data, error } = await supabase
                .from(DB_TABLES.job_cards)
                .insert({
                    customer_name: formData.customer_name,
                    customer_phone: formData.customer_phone,
                    customer_email: formData.customer_email || null,
                    vehicle_reg: formData.vehicle_reg.toUpperCase().replace(/\s/g, ''),
                    vehicle_make: formData.vehicle_make,
                    vehicle_model: formData.vehicle_model,
                    vehicle_year: formData.vehicle_year || null,
                    vehicle_mileage: formData.vehicle_mileage ? parseInt(formData.vehicle_mileage) : null,
                    assigned_technician_id: formData.assigned_technician_id || null,
                    assigned_technician_name: technician?.name || null,
                    job_description: formData.job_description,
                    customer_requests: formData.customer_requests || null,
                    estimated_completion: formData.estimated_completion || null,
                    status: 'received'
                })
                .select()
                .single();

            if (error) throw error;

            toast.success('Job card created!');
            router.push(`/workshop/${data.id}`);

        } catch (error) {
            console.error('Error creating job:', error);
            toast.error('Failed to create job card');
        }

        setLoading(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    return (
        <div className="container" style={{ maxWidth: '800px', padding: '1.5rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <Link href="/workshop" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', textDecoration: 'none', marginBottom: '1rem' }}>
                    <ArrowLeft size={16} /> Back to Workshop
                </Link>
                <h1 style={{ fontSize: '1.5rem' }}>New Job Card</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Create a new job to track work and costs</p>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Customer Details */}
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={18} /> Customer Details
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Name *</label>
                            <input
                                name="customer_name"
                                value={formData.customer_name}
                                onChange={handleChange}
                                placeholder="John Smith"
                                required
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Phone *</label>
                            <input
                                name="customer_phone"
                                value={formData.customer_phone}
                                onChange={handleChange}
                                placeholder="07700 900000"
                                required
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Email (optional)</label>
                            <input
                                name="customer_email"
                                type="email"
                                value={formData.customer_email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Vehicle Details */}
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Car size={18} /> Vehicle Details
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Registration *</label>
                            <input
                                name="vehicle_reg"
                                value={formData.vehicle_reg}
                                onChange={handleChange}
                                placeholder="AB12 CDE"
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    border: '2px solid #1a1a1a',
                                    borderRadius: 'var(--radius-sm)',
                                    background: '#fffef0',
                                    textTransform: 'uppercase',
                                    fontWeight: 700,
                                    fontFamily: 'monospace',
                                    letterSpacing: '0.05em'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Mileage</label>
                            <input
                                name="vehicle_mileage"
                                type="number"
                                value={formData.vehicle_mileage}
                                onChange={handleChange}
                                placeholder="45000"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Make</label>
                            <input
                                name="vehicle_make"
                                value={formData.vehicle_make}
                                onChange={handleChange}
                                placeholder="Ford"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Model</label>
                            <input
                                name="vehicle_model"
                                value={formData.vehicle_model}
                                onChange={handleChange}
                                placeholder="Focus"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Year</label>
                            <input
                                name="vehicle_year"
                                value={formData.vehicle_year}
                                onChange={handleChange}
                                placeholder="2020"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Job Details */}
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Wrench size={18} /> Job Details
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Job Description *</label>
                            <textarea
                                name="job_description"
                                value={formData.job_description}
                                onChange={handleChange}
                                placeholder="Full service, check brakes, investigate warning light..."
                                required
                                rows={3}
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Customer Requests</label>
                            <textarea
                                name="customer_requests"
                                value={formData.customer_requests}
                                onChange={handleChange}
                                placeholder="Any specific requests from the customer..."
                                rows={2}
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Assign Technician</label>
                                <select
                                    name="assigned_technician_id"
                                    value={formData.assigned_technician_id}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                >
                                    <option value="">Not assigned</option>
                                    {staff.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} - {s.role}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Estimated Completion</label>
                                <input
                                    name="estimated_completion"
                                    type="datetime-local"
                                    value={formData.estimated_completion}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit */}
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <Link href="/workshop" className="btn" style={{ border: '1px solid var(--color-border)', textDecoration: 'none' }}>
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Save size={16} />
                        {loading ? 'Creating...' : 'Create Job Card'}
                    </button>
                </div>
            </form>
        </div>
    );
}
