import bcrypt from 'bcryptjs';

// Rate limiting configuration
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_STORAGE_KEY = 'garage_login_attempts';

interface RateLimitData {
    attempts: number;
    firstAttempt: number;
    lockedUntil: number | null;
}

// Get rate limit data from localStorage
function getRateLimitData(): RateLimitData {
    if (typeof window === 'undefined') {
        return { attempts: 0, firstAttempt: Date.now(), lockedUntil: null };
    }

    try {
        const data = localStorage.getItem(RATE_LIMIT_STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
    } catch {
        // Ignore parse errors
    }

    return { attempts: 0, firstAttempt: Date.now(), lockedUntil: null };
}

// Save rate limit data to localStorage
function saveRateLimitData(data: RateLimitData): void {
    if (typeof window === 'undefined') return;

    try {
        localStorage.setItem(RATE_LIMIT_STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage errors
    }
}

// Clear rate limit data (call on successful login)
export function clearRateLimit(): void {
    if (typeof window === 'undefined') return;

    try {
        localStorage.removeItem(RATE_LIMIT_STORAGE_KEY);
    } catch {
        // Ignore storage errors
    }
}

// Check if user is locked out
export function isLockedOut(): { locked: boolean; remainingTime: number } {
    const data = getRateLimitData();

    if (data.lockedUntil && Date.now() < data.lockedUntil) {
        return {
            locked: true,
            remainingTime: Math.ceil((data.lockedUntil - Date.now()) / 1000 / 60) // minutes remaining
        };
    }

    // Reset if lockout has expired
    if (data.lockedUntil && Date.now() >= data.lockedUntil) {
        clearRateLimit();
    }

    return { locked: false, remainingTime: 0 };
}

// Record a failed login attempt
export function recordFailedAttempt(): { attemptsRemaining: number; locked: boolean } {
    const data = getRateLimitData();

    // Reset if it's been more than 15 minutes since first attempt
    if (Date.now() - data.firstAttempt > LOCKOUT_DURATION_MS) {
        data.attempts = 0;
        data.firstAttempt = Date.now();
        data.lockedUntil = null;
    }

    data.attempts++;

    const attemptsRemaining = MAX_LOGIN_ATTEMPTS - data.attempts;

    if (data.attempts >= MAX_LOGIN_ATTEMPTS) {
        data.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
        saveRateLimitData(data);
        return { attemptsRemaining: 0, locked: true };
    }

    saveRateLimitData(data);
    return { attemptsRemaining, locked: false };
}

// Hash a PIN using bcrypt
export async function hashPin(pin: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(pin, saltRounds);
}

// Verify a PIN against a hash
export async function verifyPin(pin: string, hash: string): Promise<boolean> {
    // Handle legacy plaintext PINs by checking direct match first
    // This allows migration from plaintext to hashed
    if (!hash.startsWith('$2')) {
        // It's not a bcrypt hash, compare directly (legacy support)
        return pin === hash;
    }

    return bcrypt.compare(pin, hash);
}

// Generate a secure random PIN (for reset functionality)
export function generateSecurePin(length: number = 6): string {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';

    if (typeof window !== 'undefined' && window.crypto) {
        const array = new Uint32Array(length);
        window.crypto.getRandomValues(array);
        for (let i = 0; i < length; i++) {
            result += chars[array[i] % chars.length];
        }
    } else {
        // Fallback for server-side (less secure but still random)
        for (let i = 0; i < length; i++) {
            result += chars[Math.floor(Math.random() * chars.length)];
        }
    }

    return result;
}
