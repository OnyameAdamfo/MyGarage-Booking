'use client';
import React from 'react';

export default function DevicePreview() {
    return (
        <div style={{ minHeight: '100vh', background: '#1a1a1a', padding: '2rem', fontFamily: 'monospace', color: 'white' }}>
            <h1 style={{ marginBottom: '2rem', textAlign: 'center', color: 'white' }}>Device Responsibility Lab</h1>

            <div style={{ display: 'flex', gap: '4rem', overflowX: 'auto', paddingBottom: '2rem', alignItems: 'flex-start' }}>

                {/* Mobile View (iPhone SE/12 mini approx) */}
                <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ marginBottom: '1rem', color: '#888' }}>Starting Mobile (375px)</div>
                    <div style={{
                        width: '375px', height: '667px', background: 'white',
                        border: '12px solid #333', borderRadius: '30px', overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <iframe src="/" style={{ width: '100%', height: '100%', border: 'none' }} title="Mobile Preview" />
                    </div>
                </div>

                {/* Tablet View (iPad Mini/Air) */}
                <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ marginBottom: '1rem', color: '#888' }}>Tablet (768px)</div>
                    <div style={{
                        width: '768px', height: '1024px', background: 'white',
                        border: '12px solid #333', borderRadius: '30px', overflow: 'hidden'
                    }}>
                        <iframe src="/" style={{ width: '100%', height: '100%', border: 'none' }} title="Tablet Preview" />
                    </div>
                </div>

                {/* Desktop View */}
                <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ marginBottom: '1rem', color: '#888' }}>Desktop (1280px)</div>
                    <div style={{
                        width: '1280px', height: '800px', background: 'white',
                        border: '12px solid #333', borderRadius: '12px', overflow: 'hidden'
                    }}>
                        <iframe src="/" style={{ width: '100%', height: '100%', border: 'none' }} title="Desktop Preview" />
                    </div>
                </div>

            </div>
        </div>
    );
}
