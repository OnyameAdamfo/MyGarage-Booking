import Link from 'next/link';
import React from 'react';
import { supabase } from '@/lib/supabase';
import { DB_TABLES } from '@/lib/config';

export const revalidate = 60;

interface Staff {
    id: string;
    name: string;
    role: string;
    bio: string;
    specialties: string[];
}

import StaffCard from '@/components/StaffCard';

export default async function StaffPage() {
    const { data: team } = await supabase.from(DB_TABLES.staff).select('*').order('name');

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 style={{ marginBottom: '1rem' }}>Meet Our Team</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1.25rem' }}>
                    Expert mechanics dedicated to keeping your vehicle running safely.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {((team as unknown as Staff[]) || []).map((member: Staff) => (
                    <StaffCard key={member.id} member={member} />
                ))}
            </div>
        </div>
    );
}
