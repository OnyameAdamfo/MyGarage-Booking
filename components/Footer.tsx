import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Instagram, Clock, Facebook } from 'lucide-react';
import { SALON_CONFIG } from '@/lib/config';

export default function Footer() {
    return (
        <footer style={{
            background: 'var(--color-bg-panel)',
            borderTop: '1px solid var(--color-border)',
            padding: '4rem 2rem 2rem',
            marginTop: 'auto'
        }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem' }}>

                {/* Brand */}
                <div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 700 }}>
                        {SALON_CONFIG.name.replace(' ', '')}<span style={{ color: 'var(--color-primary)' }}>.</span>
                    </h3>
                    <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                        {SALON_CONFIG.description}. <br />
                        Quality Service since 2010.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Link href={`https://instagram.com/${SALON_CONFIG.instagram.replace('@', '')}`} target="_blank" style={{ color: 'inherit' }}>
                            <Instagram size={20} />
                        </Link>
                        <Link href="#" style={{ color: 'inherit' }}>
                            <Facebook size={20} />
                        </Link>
                    </div>
                </div>

                {/* Contact */}
                <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Contact Us</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: 'var(--color-text-muted)' }}>
                            <MapPin size={18} style={{ color: 'var(--color-primary)', marginTop: 3 }} />
                            <span>
                                {SALON_CONFIG.address}<br />
                                <Link
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SALON_CONFIG.address)}`}
                                    target="_blank"
                                    style={{ color: 'var(--color-primary)', fontSize: '0.9rem', textDecoration: 'none' }}
                                >
                                    Get Directions &rarr;
                                </Link>
                            </span>
                        </li>
                        <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: 'var(--color-text-muted)' }}>
                            <Phone size={18} style={{ color: 'var(--color-primary)' }} />
                            <a href={`tel:${SALON_CONFIG.phone.replace(/\s/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                {SALON_CONFIG.phone}
                            </a>
                        </li>
                        <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: 'var(--color-text-muted)' }}>
                            <Mail size={18} style={{ color: 'var(--color-primary)' }} />
                            <a href={`mailto:${SALON_CONFIG.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                {SALON_CONFIG.email}
                            </a>
                        </li>
                    </ul>
                </div>

                {/* Opening Hours */}
                <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Opening Hours</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--color-text-muted)' }}>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Mon - Fri</span>
                            <span>09:00 - 18:00</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Saturday</span>
                            <span>10:00 - 16:00</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Sunday</span>
                            <span>Closed</span>
                        </li>
                    </ul>
                </div>

            </div>

            <div style={{
                borderTop: '1px solid var(--color-border)',
                marginTop: '4rem',
                paddingTop: '2rem',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: '0.875rem'
            }}>
                &copy; {new Date().getFullYear()} {SALON_CONFIG.name}. All rights reserved.
                <br />
                <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>v8.0 — Powered by MyGarage</span>
                <br />
                <Link href="/dashboard" style={{ opacity: 0.1, color: 'inherit', textDecoration: 'none' }}>Staff Login</Link>
            </div>
        </footer>
    );
}
