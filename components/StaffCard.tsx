'use client';
import React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Staff {
    id: string;
    name: string;
    role: string;
    bio: string;
    specialties: string[];
}

export default function StaffCard({ member }: { member: Staff }) {
    // Basic image mapping based on name
    let imageSrc = null;
    if (member.name.includes("Mike")) imageSrc = "/staff-mike.png";
    if (member.name.includes("Tom")) imageSrc = "/staff-tom.png";
    if (member.name.includes("Sarah")) imageSrc = "/staff-sarah.png";

    return (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', position: 'relative' }}>
            {/* Rating Badge */}
            <div style={{
                position: 'absolute', top: '1rem', right: '1rem',
                background: 'rgba(255,215,0,0.1)', color: '#b8860b',
                padding: '0.25rem 0.75rem', borderRadius: '100px',
                fontSize: '0.875rem', fontWeight: 600, display: 'flex', gap: '0.25rem'
            }}>
                ★ 4.9
            </div>

            {/* Avatar Placeholder or Image */}
            <div style={{
                width: '120px', height: '120px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-bg-panel), var(--color-border))',
                margin: '0 auto 1.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem',
                color: 'var(--color-primary)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                overflow: 'hidden',
                position: 'relative'
            }}>
                {imageSrc ? (
                    <img src={imageSrc} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    member.name[0]
                )}
            </div>

            <h3 style={{ marginBottom: '0.25rem', fontSize: '1.5rem' }}>{member.name}</h3>
            <div style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '1rem' }}>
                {member.role}
            </div>

            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
                {member.bio || "Dedicated to providing top-quality service for your vehicle."}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <Link href="/book" className="btn btn-primary" style={{ textDecoration: 'none', fontSize: '0.9rem' }}>
                    Book Now
                </Link>
                <button className="btn" style={{
                    background: 'transparent', border: '1px solid var(--color-border)',
                    color: 'var(--color-text-muted)', fontSize: '0.9rem', cursor: 'pointer'
                }} onClick={() => toast.success('Thanks! Rating submitted.')}>
                    Review Tech
                </button>
            </div>
        </div>
    );
}
