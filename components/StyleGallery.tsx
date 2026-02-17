'use client';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

// Placeholder premium images (Unsplash source)
const STYLES = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=800',
        title: 'Silk Press & Treatment',
        category: 'Hair'
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&q=80&w=800',
        title: 'Luxury Facial',
        category: 'Spa'
    },
    {
        id: 3,
        image: '/nail-artistry.png',
        title: 'Gel Manicure',
        category: 'Nails'
    },
    {
        id: 4,
        image: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=800',
        title: 'Bridal Styling',
        category: 'Hair'
    }
];

export default function StyleGallery() {
    return (
        <section style={{ padding: '0 0 6rem' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Latest Looks</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem'
            }}>
                {STYLES.map((style) => (
                    <div key={style.id} className="glass-panel" style={{
                        padding: '0.75rem',
                        overflow: 'hidden',
                        transition: 'transform 0.3s ease',
                        cursor: 'pointer'
                    }}>
                        <div style={{
                            position: 'relative',
                            height: '350px',
                            borderRadius: 'calc(var(--radius-sm) - 4px)',
                            overflow: 'hidden',
                            marginBottom: '1rem'
                        }}>
                            {/* Next/Image requires a defined domain in config, using standard img for external url simplicity in this demo */}
                            <img
                                src={style.image}
                                alt={style.title}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    transition: 'transform 0.5s ease'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            />
                            <div style={{
                                position: 'absolute',
                                top: '1rem',
                                left: '1rem',
                                background: 'rgba(255,255,255,0.9)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '99px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                color: 'black'
                            }}>
                                {style.category}
                            </div>
                        </div>

                        <div style={{ padding: '0 0.5rem 0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{style.title}</h3>
                            <Link href="/book" style={{
                                textDecoration: 'none',
                                color: 'var(--color-primary)',
                                fontSize: '0.9rem',
                                fontWeight: 600
                            }}>
                                Book This &rarr;
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
