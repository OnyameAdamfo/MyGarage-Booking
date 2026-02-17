import { z } from 'zod';

// PIN validation schema
export const pinSchema = z.string()
    .min(4, 'PIN must be at least 4 characters')
    .max(20, 'PIN must be at most 20 characters');

// Booking form validation (adapted for garage with vehicle fields)
export const bookingSchema = z.object({
    name: z.string()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must be at most 100 characters')
        .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
    phone: z.string()
        .min(10, 'Phone number must be at least 10 digits')
        .max(20, 'Phone number must be at most 20 digits')
        .regex(/^[\d\s+()-]+$/, 'Invalid phone number format'),
    email: z.string()
        .email('Invalid email address')
        .optional()
        .or(z.literal('')),
    // Vehicle fields
    car_reg: z.string()
        .min(2, 'Registration must be at least 2 characters')
        .max(10, 'Registration must be at most 10 characters')
        .regex(/^[A-Z0-9\s]+$/i, 'Invalid registration format'),
    car_make: z.string()
        .max(50, 'Make must be at most 50 characters')
        .optional()
        .or(z.literal('')),
    car_model: z.string()
        .max(50, 'Model must be at most 50 characters')
        .optional()
        .or(z.literal('')),
    car_year: z.string()
        .max(4, 'Year must be 4 digits')
        .optional()
        .or(z.literal('')),
    notes: z.string()
        .max(1000, 'Notes must be at most 1000 characters')
        .optional()
        .or(z.literal(''))
});

// Staff/Mechanic form validation
export const staffSchema = z.object({
    name: z.string()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must be at most 100 characters'),
    role: z.string()
        .min(2, 'Role must be at least 2 characters')
        .max(50, 'Role must be at most 50 characters'),
    bio: z.string()
        .max(500, 'Bio must be at most 500 characters')
        .optional()
        .or(z.literal('')),
    specialties: z.array(z.string()).optional()
});

// Service/Job form validation
export const serviceSchema = z.object({
    category: z.string()
        .min(2, 'Category must be at least 2 characters')
        .max(50, 'Category must be at most 50 characters'),
    name: z.string()
        .min(2, 'Job name must be at least 2 characters')
        .max(100, 'Job name must be at most 100 characters'),
    price_text: z.string()
        .min(1, 'Price is required')
        .max(20, 'Price text must be at most 20 characters'),
    duration_min: z.number()
        .min(5, 'Duration must be at least 5 minutes')
        .max(480, 'Duration must be at most 8 hours'),
    description: z.string()
        .max(500, 'Description must be at most 500 characters')
        .optional()
        .or(z.literal(''))
});

// Settings validation
export const settingsSchema = z.object({
    opening_time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
    closing_time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
    closed_days: z.array(z.number().min(0).max(6)).optional() // 0=Sunday, 6=Saturday
});

// Sanitize text input to prevent XSS
export function sanitizeInput(input: string): string {
    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

// Validate and sanitize booking data
export function validateBooking(data: unknown) {
    const result = bookingSchema.safeParse(data);
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors };
    }
    // Sanitize all string fields
    const sanitized = {
        ...result.data,
        name: sanitizeInput(result.data.name),
        car_reg: sanitizeInput(result.data.car_reg.toUpperCase()),
        car_make: result.data.car_make ? sanitizeInput(result.data.car_make) : undefined,
        car_model: result.data.car_model ? sanitizeInput(result.data.car_model) : undefined,
        notes: result.data.notes ? sanitizeInput(result.data.notes) : undefined
    };
    return { success: true, data: sanitized };
}

// Type exports
export type BookingData = z.infer<typeof bookingSchema>;
export type StaffData = z.infer<typeof staffSchema>;
export type ServiceData = z.infer<typeof serviceSchema>;
export type SettingsData = z.infer<typeof settingsSchema>;
