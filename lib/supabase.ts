import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Ensure keys are present for debugging
if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase Environment Variables. Check .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
