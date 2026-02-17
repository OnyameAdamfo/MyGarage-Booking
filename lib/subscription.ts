/**
 * Subscription Tier System for MyGarage
 *
 * Master Bypass: Add ?admin=MYGARAGE2025 to any URL to unlock all features
 * This allows you to demo the full app without restrictions
 */

// Your secret master key - change this to something only you know
export const MASTER_BYPASS_KEY = 'MYGARAGE2025';

// Subscription tiers
export type SubscriptionTier = 'basic' | 'pro' | 'premium' | 'trial';

// Feature definitions (garage-specific)
export type Feature =
    | 'booking'           // Basic booking system
    | 'schedule'          // View schedule
    | 'staff_management'  // Manage mechanics (limited in basic)
    | 'services'          // Manage jobs/services
    | 'analytics'         // Analytics dashboard
    | 'marketing'         // Marketing materials (QR codes, flyers)
    | 'fleet_accounts'    // Fleet/trade accounts
    | 'embed_widget'      // White-label embed
    | 'multi_currency'    // Currency selection
    | 'vehicle_history'   // Vehicle service history
    | 'week_view'         // Week calendar view
    | 'google_calendar'   // Google Calendar sync
    | 'qr_code'           // QR code generator
    | 'unlimited_staff'   // No mechanic limit
    | 'dvi'               // Digital Vehicle Inspection
    | 'mot_reminders'     // MOT due date reminders
    | 'customer_tracking'; // Customer vehicle tracking portal

// What each tier includes
export const TIER_FEATURES: Record<SubscriptionTier, Feature[]> = {
    trial: [
        'booking',
        'schedule',
        'staff_management',
        'services',
        'dvi',
        'customer_tracking'
    ],
    basic: [
        'booking',
        'schedule',
        'staff_management', // Limited to 3 mechanics
        'services',
        'week_view',
        'dvi',
        'customer_tracking',
        'mot_reminders'
    ],
    pro: [
        'booking',
        'schedule',
        'staff_management',
        'services',
        'analytics',
        'marketing',
        'fleet_accounts',
        'multi_currency',
        'vehicle_history',
        'week_view',
        'google_calendar',
        'qr_code',
        'unlimited_staff',
        'dvi',
        'mot_reminders',
        'customer_tracking'
    ],
    premium: [
        'booking',
        'schedule',
        'staff_management',
        'services',
        'analytics',
        'marketing',
        'fleet_accounts',
        'embed_widget',
        'multi_currency',
        'vehicle_history',
        'week_view',
        'google_calendar',
        'qr_code',
        'unlimited_staff',
        'dvi',
        'mot_reminders',
        'customer_tracking'
    ]
};

// Mechanic limits per tier
export const STAFF_LIMITS: Record<SubscriptionTier, number> = {
    trial: 1,
    basic: 3,
    pro: 999,
    premium: 999
};

// Bay/ramp limits per tier
export const BAY_LIMITS: Record<SubscriptionTier, number> = {
    trial: 1,
    basic: 2,
    pro: 999,
    premium: 999
};

// Tier display info
export const TIER_INFO: Record<SubscriptionTier, { name: string; price: string; color: string }> = {
    trial: { name: 'Trial', price: 'Free', color: '#888' },
    basic: { name: 'Starter', price: '£29/mo', color: '#3b82f6' },
    pro: { name: 'Professional', price: '£59/mo', color: '#8b5cf6' },
    premium: { name: 'Enterprise', price: '£99/mo', color: '#f59e0b' }
};

// Subscription status interface
export interface SubscriptionStatus {
    tier: SubscriptionTier;
    active: boolean;
    expiresAt: string | null;
    isMasterBypass: boolean;
}

/**
 * Check if master bypass is active (for your testing/demos)
 */
export function checkMasterBypass(): boolean {
    if (typeof window === 'undefined') return false;

    const urlParams = new URLSearchParams(window.location.search);
    const adminKey = urlParams.get('admin');

    // Also check sessionStorage so bypass persists during session
    const storedBypass = sessionStorage.getItem('garageMasterBypass');

    if (adminKey === MASTER_BYPASS_KEY) {
        // Store in session so they don't need to keep adding ?admin=
        sessionStorage.setItem('garageMasterBypass', 'true');
        return true;
    }

    return storedBypass === 'true';
}

/**
 * Clear master bypass (for testing client experience)
 */
export function clearMasterBypass(): void {
    if (typeof window !== 'undefined') {
        sessionStorage.removeItem('garageMasterBypass');
    }
}

/**
 * Check if a feature is available for the given tier
 */
export function hasFeature(tier: SubscriptionTier, feature: Feature, isBypass: boolean = false): boolean {
    // Master bypass unlocks everything
    if (isBypass) return true;

    return TIER_FEATURES[tier]?.includes(feature) ?? false;
}

/**
 * Check if subscription is active (not expired)
 */
export function isSubscriptionActive(expiresAt: string | null, isBypass: boolean = false): boolean {
    // Master bypass is always active
    if (isBypass) return true;

    if (!expiresAt) return false;

    const expiry = new Date(expiresAt);
    return expiry > new Date();
}

/**
 * Get days until expiry (or days overdue if negative)
 */
export function getDaysUntilExpiry(expiresAt: string | null): number | null {
    if (!expiresAt) return null;

    const expiry = new Date(expiresAt);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get mechanic limit for tier
 */
export function getStaffLimit(tier: SubscriptionTier, isBypass: boolean = false): number {
    if (isBypass) return 999;
    return STAFF_LIMITS[tier] ?? 3;
}

/**
 * Get bay/ramp limit for tier
 */
export function getBayLimit(tier: SubscriptionTier, isBypass: boolean = false): number {
    if (isBypass) return 999;
    return BAY_LIMITS[tier] ?? 2;
}

/**
 * Default subscription for new clients
 */
export const DEFAULT_SUBSCRIPTION: Omit<SubscriptionStatus, 'isMasterBypass'> = {
    tier: 'trial',
    active: true,
    expiresAt: null // Trial doesn't expire, but has limited features
};
