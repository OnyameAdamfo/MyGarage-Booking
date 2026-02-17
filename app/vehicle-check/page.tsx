'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Car, Calendar, Gauge, AlertTriangle, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, ArrowLeft, Shield, FileText } from 'lucide-react';
import { SALON_CONFIG } from '@/lib/config';

interface MOTComment {
    text: string;
    type: 'ADVISORY' | 'FAIL' | 'PRS' | 'MINOR' | 'MAJOR' | 'DANGEROUS';
}

interface MOTTest {
    completedDate: string;
    testResult: 'PASSED' | 'FAILED';
    expiryDate?: string;
    odometerValue?: string;
    odometerUnit?: string;
    motTestNumber: string;
    rfrAndComments?: MOTComment[];
}

interface VehicleData {
    registration: string;
    make: string;
    model: string;
    firstUsedDate?: string;
    fuelType?: string;
    primaryColour?: string;
    motTests?: MOTTest[];
    motTestExpiryDate?: string;
    error?: string;
}

export default function VehicleCheckPage() {
    const [registration, setRegistration] = useState('');
    const [loading, setLoading] = useState(false);
    const [vehicle, setVehicle] = useState<VehicleData | null>(null);
    const [error, setError] = useState('');
    const [expandedTest, setExpandedTest] = useState<number | null>(0);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!registration.trim()) return;

        setLoading(true);
        setError('');
        setVehicle(null);

        try {
            const res = await fetch(`/api/mot-history?reg=${encodeURIComponent(registration)}`);
            const data = await res.json();

            if (data.error) {
                setError(data.error);
            } else {
                setVehicle(data);
                setExpandedTest(0);
            }
        } catch {
            setError('Failed to fetch vehicle data. Please try again.');
        }

        setLoading(false);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getDaysUntilExpiry = (expiryDate: string) => {
        const expiry = new Date(expiryDate);
        const now = new Date();
        const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return diff;
    };

    const getExpiryStatus = (expiryDate?: string) => {
        if (!expiryDate) return { color: '#6b7280', text: 'Unknown', urgent: false };
        const days = getDaysUntilExpiry(expiryDate);
        if (days < 0) return { color: '#ef4444', text: `Expired ${Math.abs(days)} days ago`, urgent: true };
        if (days <= 14) return { color: '#f59e0b', text: `Expires in ${days} days`, urgent: true };
        if (days <= 30) return { color: '#eab308', text: `Expires in ${days} days`, urgent: false };
        return { color: '#22c55e', text: `Expires ${formatDate(expiryDate)}`, urgent: false };
    };

    const getCommentColor = (type: string) => {
        switch (type) {
            case 'DANGEROUS':
            case 'MAJOR':
            case 'FAIL':
                return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' };
            case 'MINOR':
            case 'ADVISORY':
                return { bg: '#fffbeb', border: '#fde68a', text: '#d97706' };
            case 'PRS':
                return { bg: '#f0fdf4', border: '#bbf7d0', text: '#16a34a' };
            default:
                return { bg: '#f9fafb', border: '#e5e7eb', text: '#6b7280' };
        }
    };

    return (
        <div className="container" style={{ maxWidth: '900px', padding: '2rem 1rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', textDecoration: 'none', marginBottom: '1rem' }}>
                    <ArrowLeft size={16} /> Back to Home
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div style={{
                        width: 50,
                        height: 50,
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--color-primary), #6366f1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Shield size={24} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Free Vehicle Check</h1>
                        <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>Official MOT history from GOV.UK</p>
                    </div>
                </div>
            </div>

            {/* Search Form */}
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                <form onSubmit={handleSearch}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                        Enter Vehicle Registration
                    </label>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <input
                            type="text"
                            value={registration}
                            onChange={(e) => setRegistration(e.target.value.toUpperCase())}
                            placeholder="e.g. AB12 CDE"
                            style={{
                                flex: 1,
                                padding: '1rem',
                                fontSize: '1.25rem',
                                fontWeight: 700,
                                letterSpacing: '0.1em',
                                textAlign: 'center',
                                border: '2px solid var(--color-border)',
                                borderRadius: 'var(--radius-sm)',
                                background: '#fffef0',
                                textTransform: 'uppercase'
                            }}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !registration.trim()}
                            style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            {loading ? (
                                <>Searching...</>
                            ) : (
                                <><Search size={18} /> Check Vehicle</>
                            )}
                        </button>
                    </div>
                </form>

                {/* Features List */}
                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                    {[
                        { icon: FileText, text: 'Full MOT history' },
                        { icon: Gauge, text: 'Mileage records' },
                        { icon: AlertTriangle, text: 'Past failures & advisories' },
                        { icon: Calendar, text: 'Expiry dates' }
                    ].map((feature, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <feature.icon size={16} color="var(--color-primary)" />
                            {feature.text}
                        </div>
                    ))}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="glass-panel" style={{
                    padding: '1.5rem',
                    marginBottom: '1.5rem',
                    background: '#fef2f2',
                    border: '1px solid #fecaca'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#dc2626' }}>
                        <XCircle size={20} />
                        <span>{error}</span>
                    </div>
                </div>
            )}

            {/* Vehicle Results */}
            {vehicle && !vehicle.error && (
                <>
                    {/* Vehicle Summary */}
                    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            {/* Registration Plate */}
                            <div style={{
                                background: '#fffef0',
                                border: '3px solid #1a1a1a',
                                borderRadius: '8px',
                                padding: '0.75rem 1.5rem',
                                fontWeight: 800,
                                fontSize: '1.5rem',
                                letterSpacing: '0.05em',
                                fontFamily: 'monospace'
                            }}>
                                {vehicle.registration}
                            </div>

                            {/* Vehicle Details */}
                            <div style={{ flex: 1, minWidth: '200px' }}>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                                    {vehicle.make} {vehicle.model}
                                </h2>
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', color: 'var(--color-text-muted)' }}>
                                    {vehicle.primaryColour && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Car size={14} /> {vehicle.primaryColour}
                                        </span>
                                    )}
                                    {vehicle.fuelType && (
                                        <span>{vehicle.fuelType}</span>
                                    )}
                                    {vehicle.firstUsedDate && (
                                        <span>First registered: {formatDate(vehicle.firstUsedDate)}</span>
                                    )}
                                </div>
                            </div>

                            {/* MOT Status */}
                            {vehicle.motTestExpiryDate && (
                                <div style={{
                                    padding: '1rem 1.5rem',
                                    borderRadius: 'var(--radius-sm)',
                                    background: getExpiryStatus(vehicle.motTestExpiryDate).urgent ? '#fef2f2' : '#f0fdf4',
                                    border: `2px solid ${getExpiryStatus(vehicle.motTestExpiryDate).color}`,
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                        MOT Status
                                    </div>
                                    <div style={{ fontWeight: 700, color: getExpiryStatus(vehicle.motTestExpiryDate).color }}>
                                        {getExpiryStatus(vehicle.motTestExpiryDate).text}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* MOT History */}
                    {vehicle.motTests && vehicle.motTests.length > 0 && (
                        <div className="glass-panel" style={{ padding: '2rem' }}>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Clock size={20} />
                                MOT Test History ({vehicle.motTests.length} tests)
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {vehicle.motTests.map((test, index) => (
                                    <div
                                        key={test.motTestNumber}
                                        style={{
                                            border: '1px solid var(--color-border)',
                                            borderRadius: 'var(--radius-sm)',
                                            overflow: 'hidden',
                                            background: index === 0 ? '#fafafa' : 'white'
                                        }}
                                    >
                                        {/* Test Header */}
                                        <div
                                            onClick={() => setExpandedTest(expandedTest === index ? null : index)}
                                            style={{
                                                padding: '1rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '1rem',
                                                cursor: 'pointer',
                                                background: test.testResult === 'PASSED' ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)'
                                            }}
                                        >
                                            {/* Result Badge */}
                                            <div style={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: '50%',
                                                background: test.testResult === 'PASSED' ? '#22c55e' : '#ef4444',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                {test.testResult === 'PASSED' ? (
                                                    <CheckCircle size={20} color="white" />
                                                ) : (
                                                    <XCircle size={20} color="white" />
                                                )}
                                            </div>

                                            {/* Test Info */}
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600 }}>
                                                    {formatDate(test.completedDate)}
                                                    {index === 0 && <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', background: 'var(--color-primary)', color: 'white', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>Latest</span>}
                                                </div>
                                                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                                    {test.odometerValue && (
                                                        <span><Gauge size={12} style={{ display: 'inline', marginRight: '0.25rem' }} />{parseInt(test.odometerValue).toLocaleString()} {test.odometerUnit}</span>
                                                    )}
                                                    {test.rfrAndComments && test.rfrAndComments.length > 0 && (
                                                        <span style={{ marginLeft: '1rem' }}>{test.rfrAndComments.length} item(s)</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Result Text */}
                                            <div style={{
                                                fontWeight: 700,
                                                color: test.testResult === 'PASSED' ? '#22c55e' : '#ef4444'
                                            }}>
                                                {test.testResult}
                                            </div>

                                            {/* Expand Icon */}
                                            {expandedTest === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </div>

                                        {/* Expanded Details */}
                                        {expandedTest === index && (
                                            <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', background: 'white' }}>
                                                {test.rfrAndComments && test.rfrAndComments.length > 0 ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                        {test.rfrAndComments.map((comment, ci) => {
                                                            const colors = getCommentColor(comment.type);
                                                            return (
                                                                <div
                                                                    key={ci}
                                                                    style={{
                                                                        padding: '0.75rem',
                                                                        background: colors.bg,
                                                                        border: `1px solid ${colors.border}`,
                                                                        borderRadius: '6px',
                                                                        display: 'flex',
                                                                        alignItems: 'flex-start',
                                                                        gap: '0.75rem'
                                                                    }}
                                                                >
                                                                    <span style={{
                                                                        fontSize: '0.7rem',
                                                                        fontWeight: 700,
                                                                        padding: '0.2rem 0.4rem',
                                                                        background: colors.text,
                                                                        color: 'white',
                                                                        borderRadius: '3px'
                                                                    }}>
                                                                        {comment.type}
                                                                    </span>
                                                                    <span style={{ fontSize: '0.9rem', color: colors.text }}>
                                                                        {comment.text}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        <CheckCircle size={16} />
                                                        No advisories or failures recorded
                                                    </div>
                                                )}

                                                <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                                    Test number: {test.motTestNumber}
                                                    {test.expiryDate && <span style={{ marginLeft: '1rem' }}>Expired: {formatDate(test.expiryDate)}</span>}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Book Service CTA */}
                    <div className="glass-panel" style={{
                        padding: '2rem',
                        marginTop: '1.5rem',
                        background: 'linear-gradient(135deg, var(--color-primary), #6366f1)',
                        color: 'white',
                        textAlign: 'center'
                    }}>
                        <h3 style={{ marginBottom: '0.5rem' }}>Need an MOT or Service?</h3>
                        <p style={{ marginBottom: '1rem', opacity: 0.9 }}>
                            Book online with {SALON_CONFIG.name} - we&apos;ll take care of your vehicle
                        </p>
                        <Link
                            href={`/book?reg=${vehicle.registration}`}
                            className="btn"
                            style={{
                                background: 'white',
                                color: 'var(--color-primary)',
                                fontWeight: 600,
                                padding: '0.75rem 2rem'
                            }}
                        >
                            Book Now
                        </Link>
                    </div>
                </>
            )}

            {/* Info Footer */}
            <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <strong>About this service:</strong> This free vehicle check uses official data from the UK Government&apos;s MOT history service.
                The information shown is the same data used by the DVSA and trading standards. For the most accurate results,
                ensure you enter the registration exactly as it appears on your V5C document.
            </div>
        </div>
    );
}
