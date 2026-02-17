import Link from 'next/link';
import React from 'react';
import { SALON_CONFIG } from '@/lib/config';

export default function Navbar() {
  return (
    <nav className="glass-panel" style={{
      position: 'fixed',
      top: '1rem',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'calc(100% - 2rem)',
      maxWidth: '1200px',
      zIndex: 50,
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div style={{ fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          {SALON_CONFIG.logoText.replace(' ', '')}<span style={{ color: 'var(--color-primary)' }}>.</span>
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        {/* Helper class to hide on mobile defined in globals.css */}
        <div className="nav-links" style={{ display: 'flex', gap: '2rem' }}>
          <Link href="/services" className="btn-ghost" style={{ textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem' }}>
            Services
          </Link>

          <Link href="/staff" className="btn-ghost" style={{ textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem' }}>
            Team
          </Link>

          <Link href="/track" className="btn-ghost" style={{ textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem' }}>
            Track Repair
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Link href="/dashboard" style={{ opacity: 0.3, color: 'inherit', display: 'flex' }} aria-label="Staff Access">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          </Link>
          <Link href="/book" className="btn btn-primary" style={{ textDecoration: 'none', whiteSpace: 'nowrap', padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
            Book Now
          </Link>
        </div>
      </div>
    </nav>
  );
}
