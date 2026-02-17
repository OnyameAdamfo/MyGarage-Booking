import Link from 'next/link';
import React from 'react';
import { supabase } from '@/lib/supabase';
import { DB_TABLES } from '@/lib/config';

// Revalidate data every 60 seconds
export const revalidate = 60;

interface Service {
    id: string;
    category: string;
    name: string;
    price_text: string;
    duration_min: number;
    description: string;
}

export default async function ServicesPage() {
    const { data: services } = await supabase
        .from(DB_TABLES.services)
        .select('*')
        .order('category');

    // Group services by category
    const groupedServices = (services || []).reduce((acc: Record<string, Service[]>, service: Service) => {
        if (!acc[service.category]) acc[service.category] = [];
        acc[service.category].push(service);
        return acc;
    }, {});

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 style={{ marginBottom: '1rem' }}>Our Services</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1.25rem' }}>
                    Curated treatments for your well-being.
                </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', maxWidth: '800px', margin: '0 auto' }}>
                {Object.keys(groupedServices).map((category) => (
                    <div key={category}>
                        <h2 style={{ marginBottom: '2rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                            {category}
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {groupedServices[category].map((item: Service) => (
                                <div key={item.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{item.name}</h3>
                                            <span style={{ fontWeight: 600, fontSize: '1.125rem' }}>{item.price_text}</span>
                                        </div>
                                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                            {item.description}
                                        </p>
                                        <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-primary)' }}>
                                            {item.duration_min} min
                                        </span>
                                    </div>
                                    <Link href="/book" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem', textDecoration: 'none' }}>
                                        Book
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {(!services || services.length === 0) && (
                    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        No services found. Please run the setup script in Supabase.
                    </div>
                )}
            </div>
        </div>
    );
}
