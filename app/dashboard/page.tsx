'use client';
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Calendar, Clock, User, FileText, CheckCircle, XCircle, MoreHorizontal, Send, Lock, AlertTriangle, Crown, Zap, BarChart3, Users, Wrench, Megaphone, Settings, Plus, Edit2, Trash2, QrCode, Download } from 'lucide-react';
import { toast } from 'sonner';
import { DB_TABLES, SALON_CONFIG } from '@/lib/config';
import QRCodeLib from 'qrcode';
import { isLockedOut, recordFailedAttempt, clearRateLimit, verifyPin, hashPin } from '@/lib/security';
import { pinSchema } from '@/lib/validation';
import {
    SubscriptionStatus,
    SubscriptionTier,
    Feature,
    checkMasterBypass,
    clearMasterBypass,
    hasFeature,
    isSubscriptionActive,
    getDaysUntilExpiry,
    getStaffLimit,
    TIER_INFO,
    DEFAULT_SUBSCRIPTION
} from '@/lib/subscription';

interface Appointment {
    id: string;
    time: string;
    fullTimestamp: string;
    duration: string;
    clientName: string;
    clientPhone: string;
    service: string;
    status: string;
    notes?: string;
    clientHistory?: string[]; // Simplified history for now
}

// Tab types
type TabType = 'schedule' | 'mechanics' | 'jobs' | 'analytics' | 'marketing' | 'settings';

// Staff/Mechanic interface
interface Staff {
    id: string;
    name: string;
    role: string;
    bio: string;
    specialties: string[];
}

// Service/Job interface
interface Service {
    id: string;
    category: string;
    name: string;
    price_text: string;
    duration_min: number;
    description: string;
}

export default function Dashboard() {
    // Auth State
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pin, setPin] = useState('');
    const [lockoutInfo, setLockoutInfo] = useState({ locked: false, remainingTime: 0 });

    // Dashboard State
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
    const [loading, setLoading] = useState(true);
    const detailsRef = useRef<HTMLDivElement>(null);

    // Tab State
    const [activeTab, setActiveTab] = useState<TabType>('schedule');

    // CRUD State
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [servicesList, setServicesList] = useState<Service[]>([]);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [showStaffForm, setShowStaffForm] = useState(false);
    const [showServiceForm, setShowServiceForm] = useState(false);

    // Marketing State
    const [qrDataUrl, setQrDataUrl] = useState<string>('');
    const [qrLoading, setQrLoading] = useState(false);

    // Subscription State
    const [subscription, setSubscription] = useState<SubscriptionStatus>({
        ...DEFAULT_SUBSCRIPTION,
        isMasterBypass: false
    });

    // Check if feature is available
    const canAccess = (feature: Feature): boolean => {
        return hasFeature(subscription.tier, feature, subscription.isMasterBypass);
    };

    // Settings Mode State (legacy - will be replaced by tab)
    const [settingsMode, setSettingsMode] = useState(false);

    // Check lockout status on mount
    useEffect(() => {
        const checkLockout = () => {
            const lockout = isLockedOut();
            setLockoutInfo(lockout);
        };
        checkLockout();
        const interval = setInterval(checkLockout, 1000);
        return () => clearInterval(interval);
    }, []);

    // Load subscription on mount
    useEffect(() => {
        const isBypass = checkMasterBypass();

        const loadSubscription = async () => {
            const { data } = await supabase
                .from(DB_TABLES.settings)
                .select('key, value')
                .in('key', ['subscription_tier', 'subscription_active', 'subscription_expires']);

            if (data && data.length > 0) {
                const settingsMap: Record<string, string> = {};
                data.forEach((item: { key: string; value: string }) => {
                    settingsMap[item.key] = item.value;
                });

                setSubscription({
                    tier: (settingsMap.subscription_tier as SubscriptionTier) || 'trial',
                    active: settingsMap.subscription_active === 'true',
                    expiresAt: settingsMap.subscription_expires || null,
                    isMasterBypass: isBypass
                });
            } else {
                setSubscription({
                    ...DEFAULT_SUBSCRIPTION,
                    isMasterBypass: isBypass
                });
            }
        };

        loadSubscription();

        if (isBypass) {
            toast.success('Demo mode active - all features unlocked!', { duration: 3000 });
        }
    }, []);

    // Admin function to update PIN (with hashing)
    const updatePin = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const newPin = (form.elements.namedItem('newPin') as HTMLInputElement).value;

        // Validate PIN
        const validation = pinSchema.safeParse(newPin);
        if (!validation.success) {
            toast.error(validation.error.issues[0].message);
            return;
        }

        // Hash the new PIN
        const hashedPin = await hashPin(newPin);

        const { error } = await supabase.from(DB_TABLES.settings).upsert({ key: 'admin_pin', value: hashedPin });
        if (error) toast.error('Failed to update PIN');
        else {
            toast.success('PIN Updated Successfully!');
            setActiveTab('schedule');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        // Check if locked out
        if (lockoutInfo.locked) {
            toast.error(`Too many attempts. Try again in ${lockoutInfo.remainingTime} minutes.`);
            return;
        }

        try {
            // DB Check
            const { data } = await supabase
                .from(DB_TABLES.settings)
                .select('value')
                .eq('key', 'admin_pin')
                .single();

            const storedPin = data?.value || 'admin2025';

            // Verify PIN (supports both hashed and plain text for migration)
            const isValid = await verifyPin(pin, storedPin);

            if (isValid) {
                clearRateLimit();
                setIsAuthenticated(true);
                toast.success('Welcome back!');
            } else {
                const result = recordFailedAttempt();
                if (result.locked) {
                    toast.error('Too many failed attempts. Locked for 15 minutes.');
                } else {
                    toast.error(`Invalid Access Code. ${result.attemptsRemaining} attempts remaining.`);
                }
            }
        } catch {
            // Fallback for offline/error
            if (pin === 'admin2025') {
                clearRateLimit();
                setIsAuthenticated(true);
                toast.success('Offline Login');
            } else {
                const result = recordFailedAttempt();
                toast.error(`Invalid Access Code. ${result.attemptsRemaining} attempts remaining.`);
            }
        }
    };

    useEffect(() => {
        if (!isAuthenticated) return;

        const fetchAppointments = async () => {
            const { data, error } = await supabase
                .from(DB_TABLES.appointments)
                .select(`*, ${DB_TABLES.services}(name, duration_min)`)
                .order('appt_time', { ascending: true });

            if (data) {
                // Transform for UI
                const formatted: Appointment[] = (data as any[]).map(appt => ({
                    id: appt.id,
                    fullTimestamp: appt.appt_time,
                    time: new Date(appt.appt_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    duration: (appt[DB_TABLES.services]?.duration_min || 60) + ' min',
                    clientName: appt.client_name,
                    clientPhone: appt.client_phone,
                    service: (appt[DB_TABLES.services] as { name: string })?.name || extractServiceFromNotes(appt.notes) || 'Unknown Service',
                    status: appt.status,
                    notes: appt.notes,
                    clientHistory: ['New Client (Demo)']
                }));
                setAppointments(formatted);
            }
            setLoading(false);
        };
        fetchAppointments();

        // Also fetch staff and services
        const fetchStaff = async () => {
            const { data } = await supabase
                .from(DB_TABLES.staff)
                .select('*')
                .order('name');
            if (data) {
                setStaffList(data as Staff[]);
            }
        };

        const fetchServices = async () => {
            const { data } = await supabase
                .from(DB_TABLES.services)
                .select('*')
                .order('category');
            if (data) {
                setServicesList(data as Service[]);
            }
        };

        fetchStaff();
        fetchServices();
    }, [isAuthenticated]);

    // =====================
    // STAFF CRUD FUNCTIONS
    // =====================
    const handleSaveStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const formData = new FormData(form);

        const staffData = {
            name: formData.get('name') as string,
            role: formData.get('role') as string,
            bio: formData.get('bio') as string || '',
            specialties: (formData.get('specialties') as string)?.split(',').map(s => s.trim()).filter(Boolean) || []
        };

        if (!staffData.name || !staffData.role) {
            toast.error('Name and role are required');
            return;
        }

        if (editingStaff) {
            // Update existing
            const { error } = await supabase
                .from(DB_TABLES.staff)
                .update(staffData)
                .eq('id', editingStaff.id);

            if (error) {
                toast.error('Failed to update mechanic');
            } else {
                toast.success('Mechanic updated!');
                setStaffList(prev => prev.map(s => s.id === editingStaff.id ? { ...s, ...staffData } : s));
            }
        } else {
            // Create new
            const { data, error } = await supabase
                .from(DB_TABLES.staff)
                .insert(staffData)
                .select()
                .single();

            if (error) {
                toast.error('Failed to add mechanic');
            } else {
                toast.success('Mechanic added!');
                setStaffList(prev => [...prev, data as Staff]);
            }
        }

        setShowStaffForm(false);
        setEditingStaff(null);
        form.reset();
    };

    const handleDeleteStaff = async (id: string) => {
        if (!confirm('Are you sure you want to remove this mechanic?')) return;

        const { error } = await supabase
            .from(DB_TABLES.staff)
            .delete()
            .eq('id', id);

        if (error) {
            toast.error('Failed to delete mechanic');
        } else {
            toast.success('Mechanic removed');
            setStaffList(prev => prev.filter(s => s.id !== id));
        }
    };

    // =====================
    // SERVICES CRUD FUNCTIONS
    // =====================
    const handleSaveService = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const formData = new FormData(form);

        const serviceData = {
            category: formData.get('category') as string,
            name: formData.get('name') as string,
            price_text: formData.get('price_text') as string,
            duration_min: parseInt(formData.get('duration_min') as string) || 60,
            description: formData.get('description') as string || ''
        };

        if (!serviceData.name || !serviceData.category || !serviceData.price_text) {
            toast.error('Name, category and price are required');
            return;
        }

        if (editingService) {
            // Update existing
            const { error } = await supabase
                .from(DB_TABLES.services)
                .update(serviceData)
                .eq('id', editingService.id);

            if (error) {
                toast.error('Failed to update job');
            } else {
                toast.success('Job updated!');
                setServicesList(prev => prev.map(s => s.id === editingService.id ? { ...s, ...serviceData } : s));
            }
        } else {
            // Create new
            const { data, error } = await supabase
                .from(DB_TABLES.services)
                .insert(serviceData)
                .select()
                .single();

            if (error) {
                toast.error('Failed to add job');
            } else {
                toast.success('Job added!');
                setServicesList(prev => [...prev, data as Service]);
            }
        }

        setShowServiceForm(false);
        setEditingService(null);
        form.reset();
    };

    const handleDeleteService = async (id: string) => {
        if (!confirm('Are you sure you want to remove this job type?')) return;

        const { error } = await supabase
            .from(DB_TABLES.services)
            .delete()
            .eq('id', id);

        if (error) {
            toast.error('Failed to delete job');
        } else {
            toast.success('Job removed');
            setServicesList(prev => prev.filter(s => s.id !== id));
        }
    };

    // =====================
    // QR CODE GENERATION
    // =====================
    const generateQrCode = async (url: string) => {
        setQrLoading(true);
        try {
            const dataUrl = await QRCodeLib.toDataURL(url, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                }
            });
            setQrDataUrl(dataUrl);
            toast.success('QR code generated!');
        } catch (err) {
            toast.error('Failed to generate QR code');
        }
        setQrLoading(false);
    };

    const downloadQrCode = () => {
        if (!qrDataUrl) return;
        const link = document.createElement('a');
        link.download = 'mygarage-booking-qr.png';
        link.href = qrDataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('QR code downloaded!');
    };

    // Helper to extract "Service: Name" from notes string
    const extractServiceFromNotes = (notes?: string) => {
        if (!notes) return null;
        const match = notes.match(/Service: ([^|]+)/);
        return match ? match[1].trim() : null;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'hsl(142, 76%, 36%)'; // Green
            case 'pending': return 'hsl(30, 80%, 55%)'; // Orange
            case 'cancelled': return 'hsl(0, 84%, 60%)'; // Red
            default: return 'var(--color-text-muted)';
        }
    };

    const downloadAppointmentICS = (appt: Appointment) => {
        if (!appt.fullTimestamp) return;

        const startDate = new Date(appt.fullTimestamp);
        const durationMin = parseInt(appt.duration) || 60;
        const endDate = new Date(startDate.getTime() + durationMin * 60000);

        // Helper: Format date to UTC string YYYYMMDDTHHmmssZ
        const formatICS = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const now = new Date();

        // ICS Content
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//MyGarage//AdminDashboard//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            `UID:admin-${appt.id}@mygarage.app`,
            `DTSTAMP:${formatICS(now)}`,
            `DTSTART:${formatICS(startDate)}`,
            `DTEND:${formatICS(endDate)}`,
            `SUMMARY:Client: ${appt.clientName} (${appt.service})`,
            `DESCRIPTION:Notes: ${appt.notes || 'None'}`,
            'LOCATION:MyGarage',
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', `booking-${appt.clientName.replace(/\s+/g, '_')}.ics`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (!isAuthenticated) {
        return (
            <div className="container" style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
                    <div style={{ width: 60, height: 60, borderRadius: '50%', background: lockoutInfo.locked ? '#fee2e2' : 'var(--color-bg-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        {lockoutInfo.locked ? (
                            <AlertTriangle size={24} color="#ef4444" />
                        ) : (
                            <Lock size={24} color="var(--color-primary)" />
                        )}
                    </div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Staff Access</h2>

                    {lockoutInfo.locked ? (
                        <div style={{ color: '#ef4444', marginBottom: '2rem' }}>
                            <p style={{ fontWeight: 600 }}>Account Temporarily Locked</p>
                            <p style={{ fontSize: '0.9rem' }}>Try again in {lockoutInfo.remainingTime} minutes</p>
                        </div>
                    ) : (
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>Please enter your store PIN.</p>
                    )}

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <input
                            autoFocus
                            type="password"
                            placeholder="Enter Code"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            disabled={lockoutInfo.locked}
                            style={{
                                padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)',
                                textAlign: 'center', letterSpacing: '0.2em', fontSize: '1.2rem', background: 'white',
                                opacity: lockoutInfo.locked ? 0.5 : 1
                            }}
                        />
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={lockoutInfo.locked}>
                            Access Dashboard
                        </button>
                    </form>
                </div>
            </div>
        );
    }



    if (loading) return <div className="container">Loading Dashboard...</div>;

    return (
        <div className="container" style={{ paddingBottom: '4rem', maxWidth: '1400px' }}>
            {/* Demo Mode Banner */}
            {subscription.isMasterBypass && (
                <div style={{
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: 'white',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Zap size={18} />
                        <span style={{ fontWeight: 600 }}>Demo Mode Active</span>
                        <span style={{ opacity: 0.9 }}>- All features unlocked for testing</span>
                    </div>
                    <button
                        onClick={() => {
                            clearMasterBypass();
                            setSubscription(prev => ({ ...prev, isMasterBypass: false }));
                            toast.success('Demo mode deactivated');
                        }}
                        style={{
                            background: 'rgba(255,255,255,0.2)',
                            border: 'none',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 500
                        }}
                    >
                        Exit Demo Mode
                    </button>
                </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Garage Dashboard</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Welcome back.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {/* Subscription Badge */}
                    <div
                        className="glass-panel"
                        style={{
                            padding: '0.5rem 1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            borderLeft: `3px solid ${TIER_INFO[subscription.tier].color}`
                        }}
                    >
                        <Crown size={16} style={{ color: TIER_INFO[subscription.tier].color }} />
                        <span style={{ fontWeight: 600, color: TIER_INFO[subscription.tier].color }}>
                            {TIER_INFO[subscription.tier].name}
                        </span>
                        {subscription.isMasterBypass && (
                            <span style={{
                                background: '#f59e0b',
                                color: 'white',
                                fontSize: '0.65rem',
                                padding: '0.15rem 0.4rem',
                                borderRadius: '4px',
                                fontWeight: 600
                            }}>
                                DEMO
                            </span>
                        )}
                    </div>
                    {/* MOT Reminders Button */}
                    <button onClick={() => window.open('/dashboard/mot', '_blank')} className="btn btn-ghost" style={{ border: '1px solid var(--color-border)' }}>
                        🔔 MOT Reminders
                    </button>
                    {/* Date Display */}
                    <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={16} />
                        <span style={{ fontWeight: 600 }}>{new Date().toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                {[
                    { id: 'schedule', label: 'Schedule', icon: Calendar, feature: 'schedule' as Feature },
                    { id: 'analytics', label: 'Analytics', icon: BarChart3, feature: 'analytics' as Feature },
                    { id: 'mechanics', label: 'Mechanics', icon: Users, feature: 'staff_management' as Feature },
                    { id: 'jobs', label: 'Jobs', icon: Wrench, feature: 'services' as Feature },
                    { id: 'marketing', label: 'Marketing', icon: Megaphone, feature: 'marketing' as Feature },
                    { id: 'settings', label: 'Settings', icon: Settings, feature: 'booking' as Feature }
                ].map(tab => {
                    const hasAccess = canAccess(tab.feature);
                    return (
                        <button
                            key={tab.id}
                            onClick={() => {
                                if (hasAccess) {
                                    setActiveTab(tab.id as TabType);
                                } else {
                                    toast.error(`Upgrade to Pro to access ${tab.label}`);
                                }
                            }}
                            className={activeTab === tab.id ? 'btn btn-primary' : 'btn'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                border: activeTab === tab.id ? 'none' : '1px solid var(--color-border)',
                                opacity: hasAccess ? 1 : 0.5,
                                position: 'relative'
                            }}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                            {!hasAccess && (
                                <Crown size={12} style={{ color: '#f59e0b', marginLeft: '0.25rem' }} />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Settings Tab */}
            {activeTab === 'settings' && (
                <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>Security Settings</h2>
                    <form onSubmit={updatePin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label>New Access PIN</label>
                        <input name="newPin" type="password" placeholder="Enter new PIN" style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }} />
                        <button className="btn btn-primary">Update PIN</button>
                    </form>
                </div>
            )}

            {/* Schedule Tab */}
            {activeTab === 'schedule' && (
                <div className="dashboard-grid">

                    {/* Left: Schedule View */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {appointments.length === 0 && <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>No appointments found.</div>}

                        {appointments.map((appt) => (
                            <div
                                key={appt.id}
                                className="glass-panel"
                                onClick={() => {
                                    setSelectedAppt(appt);
                                    // Auto-scroll to details on mobile
                                    setTimeout(() => {
                                        detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }, 100);
                                }}
                                style={{
                                    padding: '1.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1.5rem',
                                    cursor: 'pointer',
                                    border: selectedAppt?.id === appt.id ? '1px solid var(--color-primary)' : '1px solid rgba(255,255,255,0.5)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{
                                    minWidth: '80px',
                                    textAlign: 'center',
                                    borderRight: '1px solid var(--color-border)',
                                    paddingRight: '1rem'
                                }}>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{appt.time}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{appt.duration}</div>
                                </div>

                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{appt.clientName}</h3>
                                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>{appt.service}</div>
                                </div>

                                <div style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '99px',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    textTransform: 'capitalize',
                                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                                    backgroundColor: 'hsla(0,0%,50%,0.05)',
                                    color: getStatusColor(appt.status)
                                }}>
                                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: getStatusColor(appt.status) }} />
                                    {appt.status}
                                </div>

                                <MoreHorizontal size={20} color="var(--color-text-muted)" />
                            </div>
                        ))}
                    </div>

                    {/* Right: Detail View */}
                    <div ref={detailsRef} className="glass-panel" style={{ padding: '2rem', height: 'fit-content', position: 'sticky', top: '120px' }}>
                        {selectedAppt ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{ width: 50, height: 50, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{selectedAppt.clientName}</h2>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)' }}>Standard Client</span>
                                    </div>
                                </div>

                                <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1.5rem 0' }} />

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{selectedAppt.service}</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{selectedAppt.duration} • Staff: Sarah</div>

                                        {/* Status Control */}
                                        <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>Update Status (Live Tracker)</label>
                                            <select
                                                value={selectedAppt.status}
                                                onChange={async (e) => {
                                                    const newStatus = e.target.value;
                                                    // Optimistic update
                                                    setSelectedAppt({ ...selectedAppt, status: newStatus });
                                                    setAppointments(prev => prev.map(a => a.id === selectedAppt.id ? { ...a, status: newStatus } : a));

                                                    await supabase.from(DB_TABLES.appointments).update({ status: newStatus }).eq('id', selectedAppt.id);
                                                    toast.success(`Status updated to ${newStatus}`);
                                                }}
                                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                            >
                                                <option value="confirmed">Booked (Confirmed)</option>
                                                <option value="checked_in">Checked In</option>
                                                <option value="on_ramp">On Ramp (In Progress)</option>
                                                <option value="quality_check">Quality Check</option>
                                                <option value="ready">Ready for Collection</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', gap: '1rem' }}>
                                                <a href={`/track/${selectedAppt.id}`} target="_blank" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>Open Client Tracker View &rarr;</a>
                                                <a href={`/dvi/${selectedAppt.id}`} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600 }}>Start Inspection &rarr;</a>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Notes</h4>
                                        <div style={{ background: 'rgba(255,255,0,0.1)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                                            {selectedAppt.notes || "No notes available."}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>History</h4>
                                        <ul style={{ listStyle: 'none', padding: 0 }}>
                                            {selectedAppt.clientHistory?.map((h, i) => (
                                                <li key={i} style={{ padding: '0.5rem 0', borderBottom: '1px dashed var(--color-border)', fontSize: '0.9rem' }}>{h}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <button className="btn"
                                            onClick={() => window.location.href = '/book'}
                                            style={{ background: 'var(--color-bg-body)', color: 'var(--color-text-main)', border: '1px solid var(--color-border)' }}>
                                            Reschedule
                                        </button>
                                        <button className="btn btn-primary" onClick={() => {
                                            // Clean phone number (remove spaces, etc)
                                            const cleanPhone = selectedAppt.clientPhone?.replace(/\D/g, '') || '';
                                            const msg = `Hi ${selectedAppt.clientName}, confirming your appointment at MyGarage for ${selectedAppt.time}. See you soon!`;
                                            window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
                                        }}>
                                            WhatsApp
                                        </button>
                                    </div>
                                    <button
                                        className="btn"
                                        onClick={() => {
                                            // Clean phone number (remove spaces, etc)
                                            const cleanPhone = selectedAppt.clientPhone?.replace(/\D/g, '') || '';
                                            const msg = `Hi ${selectedAppt.clientName}, confirming your appointment at MyGarage for ${selectedAppt.time}. See you soon!`;
                                            window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
                                        }}
                                        style={{ border: '1px solid var(--color-border)', width: '100%', gap: '0.5rem' }}
                                    >
                                        <Send size={16} /> Send WhatsApp Reminder
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={() => downloadAppointmentICS(selectedAppt)}
                                        style={{ border: '1px solid var(--color-border)', width: '100%', gap: '0.5rem' }}
                                    >
                                        <Calendar size={16} /> Add to Calendar
                                    </button>
                                </div>

                            </>
                        ) : (
                            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '3rem 0' }}>
                                <FileText size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                <p>Select an appointment to view details</p>
                            </div>
                        )}
                    </div>

                </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                        <BarChart3 size={32} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
                        <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{appointments.length}</div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Total Bookings</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                        <CheckCircle size={32} color="hsl(142, 76%, 36%)" style={{ marginBottom: '1rem' }} />
                        <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>
                            {appointments.filter(a => a.status === 'confirmed' || a.status === 'on_ramp').length}
                        </div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Active Today</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                        <Clock size={32} color="hsl(30, 80%, 55%)" style={{ marginBottom: '1rem' }} />
                        <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>
                            {appointments.filter(a => a.status === 'pending').length}
                        </div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Pending</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                        <Wrench size={32} color="hsl(220, 70%, 50%)" style={{ marginBottom: '1rem' }} />
                        <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>
                            {appointments.filter(a => a.status === 'completed').length}
                        </div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Completed</div>
                    </div>
                </div>
            )}

            {/* Mechanics Tab - Full CRUD */}
            {activeTab === 'mechanics' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2>Team Management</h2>
                        <button
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            onClick={() => { setEditingStaff(null); setShowStaffForm(true); }}
                        >
                            <Plus size={16} /> Add Mechanic
                        </button>
                    </div>

                    {/* Add/Edit Form */}
                    {showStaffForm && (
                        <div style={{
                            background: '#f8fafc',
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '1.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            <h3 style={{ marginBottom: '1rem' }}>
                                {editingStaff ? 'Edit Mechanic' : 'Add New Mechanic'}
                            </h3>
                            <form onSubmit={handleSaveStaff} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Name *</label>
                                        <input
                                            name="name"
                                            defaultValue={editingStaff?.name || ''}
                                            placeholder="John Smith"
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Role *</label>
                                        <input
                                            name="role"
                                            defaultValue={editingStaff?.role || ''}
                                            placeholder="Senior Mechanic"
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Bio</label>
                                    <textarea
                                        name="bio"
                                        defaultValue={editingStaff?.bio || ''}
                                        placeholder="10 years experience in German vehicles..."
                                        rows={2}
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Specialties (comma-separated)</label>
                                    <input
                                        name="specialties"
                                        defaultValue={editingStaff?.specialties?.join(', ') || ''}
                                        placeholder="Brakes, Suspensions, Diagnostics"
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        className="btn"
                                        style={{ border: '1px solid var(--color-border)' }}
                                        onClick={() => { setShowStaffForm(false); setEditingStaff(null); }}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingStaff ? 'Update Mechanic' : 'Add Mechanic'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Mechanics List */}
                    {staffList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                            <Users size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>No mechanics added yet. Add your first team member!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {staffList.map((staff) => (
                                <div
                                    key={staff.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        padding: '1rem',
                                        background: 'white',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                >
                                    <div style={{
                                        width: 50,
                                        height: 50,
                                        borderRadius: '50%',
                                        background: 'var(--color-primary)',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 700,
                                        fontSize: '1.25rem'
                                    }}>
                                        {staff.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{staff.name}</div>
                                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{staff.role}</div>
                                        {staff.specialties && staff.specialties.length > 0 && (
                                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                                {staff.specialties.map((s, i) => (
                                                    <span key={i} style={{
                                                        background: 'rgba(59, 130, 246, 0.1)',
                                                        color: 'var(--color-primary)',
                                                        padding: '0.2rem 0.5rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem'
                                                    }}>
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn"
                                            style={{ padding: '0.5rem', border: '1px solid var(--color-border)' }}
                                            onClick={() => { setEditingStaff(staff); setShowStaffForm(true); }}
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="btn"
                                            style={{ padding: '0.5rem', border: '1px solid #ef4444', color: '#ef4444' }}
                                            onClick={() => handleDeleteStaff(staff.id)}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Jobs Tab - Full CRUD */}
            {activeTab === 'jobs' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2>Services & Jobs</h2>
                        <button
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            onClick={() => { setEditingService(null); setShowServiceForm(true); }}
                        >
                            <Plus size={16} /> Add Job Type
                        </button>
                    </div>

                    {/* Add/Edit Form */}
                    {showServiceForm && (
                        <div style={{
                            background: '#f8fafc',
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '1.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            <h3 style={{ marginBottom: '1rem' }}>
                                {editingService ? 'Edit Job Type' : 'Add New Job Type'}
                            </h3>
                            <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Category *</label>
                                        <select
                                            name="category"
                                            defaultValue={editingService?.category || ''}
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        >
                                            <option value="">Select category...</option>
                                            <option value="Service & Maintenance">Service & Maintenance</option>
                                            <option value="Brakes & Suspension">Brakes & Suspension</option>
                                            <option value="Engine & Diagnostics">Engine & Diagnostics</option>
                                            <option value="Tyres & Wheels">Tyres & Wheels</option>
                                            <option value="Bodywork">Bodywork</option>
                                            <option value="MOT & Testing">MOT & Testing</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Job Name *</label>
                                        <input
                                            name="name"
                                            defaultValue={editingService?.name || ''}
                                            placeholder="Full Service"
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Price Text *</label>
                                        <input
                                            name="price_text"
                                            defaultValue={editingService?.price_text || ''}
                                            placeholder="From £89"
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Duration (minutes) *</label>
                                        <input
                                            name="duration_min"
                                            type="number"
                                            min="5"
                                            max="480"
                                            defaultValue={editingService?.duration_min || 60}
                                            required
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Description</label>
                                    <textarea
                                        name="description"
                                        defaultValue={editingService?.description || ''}
                                        placeholder="Includes oil change, filter replacement, fluid top-up..."
                                        rows={2}
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        className="btn"
                                        style={{ border: '1px solid var(--color-border)' }}
                                        onClick={() => { setShowServiceForm(false); setEditingService(null); }}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingService ? 'Update Job' : 'Add Job'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Jobs List - Grouped by Category */}
                    {servicesList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                            <Wrench size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>No job types added yet. Add your first service!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {/* Group by category */}
                            {Array.from(new Set(servicesList.map(s => s.category))).map((category) => (
                                <div key={category}>
                                    <h3 style={{
                                        fontSize: '0.85rem',
                                        textTransform: 'uppercase',
                                        color: 'var(--color-text-muted)',
                                        marginBottom: '0.75rem',
                                        fontWeight: 600
                                    }}>
                                        {category}
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {servicesList.filter(s => s.category === category).map((service) => (
                                            <div
                                                key={service.id}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '1rem',
                                                    padding: '1rem',
                                                    background: 'white',
                                                    border: '1px solid var(--color-border)',
                                                    borderRadius: 'var(--radius-sm)'
                                                }}
                                            >
                                                <div style={{
                                                    width: 45,
                                                    height: 45,
                                                    borderRadius: 'var(--radius-sm)',
                                                    background: 'linear-gradient(135deg, var(--color-primary), #8b5cf6)',
                                                    color: 'white',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}>
                                                    <Wrench size={20} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 600 }}>{service.name}</div>
                                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                                        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{service.price_text}</span>
                                                        <span>•</span>
                                                        <span>{service.duration_min} mins</span>
                                                    </div>
                                                    {service.description && (
                                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                                            {service.description}
                                                        </div>
                                                    )}
                                                </div>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        className="btn"
                                                        style={{ padding: '0.5rem', border: '1px solid var(--color-border)' }}
                                                        onClick={() => { setEditingService(service); setShowServiceForm(true); }}
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        className="btn"
                                                        style={{ padding: '0.5rem', border: '1px solid #ef4444', color: '#ef4444' }}
                                                        onClick={() => handleDeleteService(service.id)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Marketing Tab - QR Code Generator */}
            {activeTab === 'marketing' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {/* QR Code Generator */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <QrCode size={24} color="var(--color-primary)" />
                            <h2 style={{ margin: 0 }}>Booking QR Code</h2>
                        </div>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
                            Generate a QR code that customers can scan to book appointments instantly.
                        </p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Booking URL</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <input
                                    id="qrUrl"
                                    type="url"
                                    defaultValue={typeof window !== 'undefined' ? `${window.location.origin}/book` : '/book'}
                                    placeholder="https://yoursite.com/book"
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                />
                                <button
                                    className="btn btn-primary"
                                    disabled={qrLoading}
                                    onClick={() => {
                                        const url = (document.getElementById('qrUrl') as HTMLInputElement)?.value;
                                        if (url) generateQrCode(url);
                                    }}
                                >
                                    {qrLoading ? 'Generating...' : 'Generate'}
                                </button>
                            </div>
                        </div>

                        {/* QR Code Display */}
                        {qrDataUrl && (
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    display: 'inline-block',
                                    padding: '1rem',
                                    background: 'white',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--color-border)',
                                    marginBottom: '1rem'
                                }}>
                                    <img src={qrDataUrl} alt="Booking QR Code" style={{ display: 'block' }} />
                                </div>
                                <div>
                                    <button
                                        className="btn btn-primary"
                                        onClick={downloadQrCode}
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <Download size={16} /> Download PNG
                                    </button>
                                </div>
                            </div>
                        )}

                        {!qrDataUrl && (
                            <div style={{
                                textAlign: 'center',
                                padding: '3rem',
                                border: '2px dashed var(--color-border)',
                                borderRadius: 'var(--radius-sm)',
                                color: 'var(--color-text-muted)'
                            }}>
                                <QrCode size={48} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                                <p>Click Generate to create your QR code</p>
                            </div>
                        )}
                    </div>

                    {/* Other Marketing Tools */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>More Marketing Tools</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-border)'
                            }}>
                                <div style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <FileText size={24} color="white" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600 }}>Promotional Flyers</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        Print-ready A4/A5 flyer templates
                                    </div>
                                </div>
                                <span style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px',
                                    fontWeight: 600
                                }}>PRO</span>
                            </div>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-border)'
                            }}>
                                <div style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Users size={24} color="white" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600 }}>Business Cards</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        QR-embedded business card designs
                                    </div>
                                </div>
                                <span style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px',
                                    fontWeight: 600
                                }}>PRO</span>
                            </div>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-border)'
                            }}>
                                <div style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Megaphone size={24} color="white" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600 }}>Social Media Kit</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        Instagram & Facebook post templates
                                    </div>
                                </div>
                                <span style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px',
                                    fontWeight: 600
                                }}>PRO</span>
                            </div>
                        </div>

                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid rgba(245, 158, 11, 0.3)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <Crown size={16} color="#f59e0b" />
                                <span style={{ fontWeight: 600, color: '#d97706' }}>Upgrade to Pro</span>
                            </div>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: 0 }}>
                                Unlock all marketing tools, unlimited staff, advanced analytics, and more.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
