export const SALON_CONFIG = {
    // Basic Info
    name: "My Garage",
    description: "Professional Car Service & Repair",
    phone: "079 000 0000",
    email: "service@mygarage.com",
    address: "Unit 5, Industrial Estate, London",

    // Branding
    themeColor: "hsl(215, 60%, 25%)", // Mechanic Blue
    logoText: "My Garage",

    // Socials
    instagram: "@mygarage_uk",
    whatsapp: "447900000000",

    // Deployment
    currency: "£",
    locale: "en-GB",

    // Database (SaaS)
    dbPrefix: "garage", // Updated for Garage app

    // Operations
    totalBays: 3, // Total concurrent jobs possible
};

export const DB_TABLES = {
    appointments: `${SALON_CONFIG.dbPrefix}_appointments`,
    services: `${SALON_CONFIG.dbPrefix}_services`,
    staff: `${SALON_CONFIG.dbPrefix}_staff`,
    settings: `${SALON_CONFIG.dbPrefix}_settings`,
    dvi: `${SALON_CONFIG.dbPrefix}_dvi`,
    signatures: `${SALON_CONFIG.dbPrefix}_signatures`,
    feedback: `${SALON_CONFIG.dbPrefix}_feedback`,
    // Job Management / Workshop CRM
    job_cards: `${SALON_CONFIG.dbPrefix}_job_cards`,
    job_parts: `${SALON_CONFIG.dbPrefix}_job_parts`,
    job_labor: `${SALON_CONFIG.dbPrefix}_job_labor`
};

// Labor rates for the garage
export const LABOR_RATES = {
    standard: 60.00,    // £/hour standard rate
    diagnostic: 80.00,  // £/hour for diagnostics
    specialist: 90.00   // £/hour for specialist work
};

// Job statuses
export const JOB_STATUSES = {
    received: { label: 'Received', color: '#6b7280', icon: 'inbox' },
    diagnosed: { label: 'Diagnosed', color: '#8b5cf6', icon: 'search' },
    awaiting_approval: { label: 'Awaiting Approval', color: '#f59e0b', icon: 'clock' },
    in_progress: { label: 'In Progress', color: '#3b82f6', icon: 'wrench' },
    quality_check: { label: 'Quality Check', color: '#06b6d4', icon: 'check-circle' },
    ready: { label: 'Ready', color: '#22c55e', icon: 'truck' },
    collected: { label: 'Collected', color: '#10b981', icon: 'check' },
    invoiced: { label: 'Invoiced', color: '#64748b', icon: 'file-text' }
} as const;
