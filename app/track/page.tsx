'use client';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { DB_TABLES } from '@/lib/config';
import { Search, Car, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function TrackLookupPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLookup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const reg = formData.get('reg') as string;
        const phone = formData.get('phone') as string;

        // Simple validation
        if (!reg || reg.length < 2) {
            toast.error('Please enter a valid registration.');
            setLoading(false);
            return;
        }

        // Query Supabase
        // Security: We match BOTH Reg and Last 4 Digits of phone to prevent snooping
        // Use 'ilike' for case-insensitive Reg
        const { data, error } = await supabase
            .from(DB_TABLES.appointments)
            .select('id, client_phone')
            .ilike('car_reg', reg.trim())
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error || !data) {
            toast.error('Booking not found. Please check details.');
            setLoading(false);
            return;
        }

        // Verify Phone (Last 4 digits)
        const dbPhone = data.client_phone?.replace(/\D/g, '') || '';
        const inputPhone = phone.replace(/\D/g, '');

        if (!dbPhone.endsWith(inputPhone) || inputPhone.length < 4) {
            toast.error('Phone number does not match our records.');
            setLoading(false);
            return;
        }

        // Success - Redirect to Tracker
        toast.success('Booking found! Redirecting...');
        router.push(`/track/${data.id}`);
    };

    return (
        <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ padding: '3rem', maxWidth: '480px', width: '100%', textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--color-bg-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid var(--color-border)' }}>
                    <Search size={28} color="var(--color-primary)" />
                </div>

                <h1 style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Track My Repair</h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                    Enter your vehicle registration and the last 4 digits of your phone number to check progress.
                </p>

                <form onSubmit={handleLookup} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <input
                            name="reg"
                            placeholder="Registration (e.g. AB12 CDE)"
                            required
                            style={{
                                width: '100%', padding: '1rem', borderRadius: 'var(--radius-sm)',
                                border: '2px solid var(--color-primary)', textAlign: 'center',
                                textTransform: 'uppercase', fontWeight: 700, fontSize: '1.2rem', letterSpacing: '0.1em',
                                background: '#fff', color: 'black'
                            }}
                        />
                    </div>
                    <div>
                        <input
                            name="phone"
                            type="tel"
                            placeholder="Last 4 Digits of Phone (e.g. 1234)"
                            required
                            maxLength={4}
                            style={{
                                width: '100%', padding: '1rem', borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-border)', textAlign: 'center',
                                fontSize: '1.1rem', letterSpacing: '0.2em'
                            }}
                        />
                    </div>

                    <button disabled={loading} className="btn btn-primary" style={{ marginTop: '0.5rem', padding: '1rem' }}>
                        {loading ? <Loader2 className="animate-spin" /> : 'Find My Vehicle'}
                    </button>
                </form>
            </div>
        </div>
    );
}
