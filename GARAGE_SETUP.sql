-- ============================================================================
-- GARAGE MANAGER - ISOLATED SCHEMA SETUP
-- All tables are prefixed with 'garage_' to prevent conflicts.
-- Run this script in your Supabase SQL Editor to initialize the database.
-- ============================================================================

-- 1. Create Staff Table (Mechanics)
create table if not exists public.garage_staff (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  role text not null, -- e.g. 'Head Mechanic', 'Technician'
  bio text,
  specialties text[] -- Array of strings e.g. ['Engine', 'Bodywork']
);

-- 2. Create Services Table
create table if not exists public.garage_services (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  category text not null, -- 'Service', 'Repair', 'MOT'
  name text not null,
  price_text text not null, -- Storing as text for flexibility e.g. 'FROM £100'
  duration_min int not null,
  description text
);

-- 3. Create Appointments Table
create table if not exists public.garage_appointments (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  client_name text not null,
  client_phone text,
  client_email text,
  service_id uuid references public.garage_services(id), -- Optional link
  staff_id uuid references public.garage_staff(id),    -- Optional link
  
  -- CAR DETAILS
  car_make text,
  car_model text,
  car_year text,
  car_reg text,
  
  notes text,
  appt_time timestamp with time zone not null,
  status text default 'pending' -- 'pending', 'confirmed', 'completed', 'cancelled'
);

-- 4. Create Settings Table (for admin PIN, business config, etc.)
create table if not exists public.garage_settings (
  key text primary key,
  value text not null
);

-- 5. Create DVI (Digital Vehicle Inspection) Table
create table if not exists public.garage_dvi (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  appointment_id uuid references public.garage_appointments(id),
  inspection_data jsonb not null, -- Array of categories with items and status
  technician_name text,
  status text default 'draft', -- 'draft', 'sent', 'approved'
  media_urls text[] -- Array of image URLs (future feature)
);

-- 6. Create Signatures Table (Customer Authorization)
create table if not exists public.garage_signatures (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  appointment_id uuid references public.garage_appointments(id),
  signer_name text not null,
  signature_data text not null, -- Base64 PNG data URL
  purpose text default 'work_authorization', -- 'work_authorization', 'payment', 'collection'
  ip_address text,
  user_agent text
);

-- 7. Create Feedback Table (Customer Reviews)
create table if not exists public.garage_feedback (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  appointment_id uuid references public.garage_appointments(id),
  rating int not null check (rating >= 1 and rating <= 5),
  would_recommend boolean,
  comment text,
  submitted_at timestamp with time zone
);

-- ============================================================================
-- JOB MANAGEMENT / WORKSHOP CRM SYSTEM
-- Tracks: Jobs, Parts, Labor, Costs - Full transparency for owner & customer
-- ============================================================================

-- 8. Create Job Cards Table (Main work order)
create table if not exists public.garage_job_cards (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  -- Link to appointment (optional - jobs can exist independently)
  appointment_id uuid references public.garage_appointments(id),

  -- Customer Info
  customer_name text not null,
  customer_phone text,
  customer_email text,

  -- Vehicle Info
  vehicle_reg text not null,
  vehicle_make text,
  vehicle_model text,
  vehicle_year text,
  vehicle_mileage int,

  -- Job Assignment
  assigned_technician_id uuid references public.garage_staff(id),
  assigned_technician_name text,

  -- Job Details
  job_description text not null,
  diagnosis_notes text,
  customer_requests text,

  -- Status & Timing
  status text default 'received', -- received, diagnosed, awaiting_approval, in_progress, quality_check, ready, collected, invoiced
  estimated_completion timestamp with time zone,
  actual_completion timestamp with time zone,

  -- Costs (auto-calculated from parts + labor)
  parts_total decimal(10,2) default 0,
  labor_total decimal(10,2) default 0,
  discount_amount decimal(10,2) default 0,
  vat_rate decimal(4,2) default 20.00,
  grand_total decimal(10,2) default 0,

  -- Customer Approval
  customer_approved boolean default false,
  approved_at timestamp with time zone,
  approval_signature text, -- Base64 signature data

  -- Access Token (for customer to view their job)
  access_token text unique default encode(gen_random_bytes(16), 'hex')
);

-- 9. Create Job Parts Table (Parts used on each job)
create table if not exists public.garage_job_parts (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  job_id uuid references public.garage_job_cards(id) on delete cascade,

  -- Part Details
  part_name text not null,
  part_number text,
  supplier text,

  -- Costs
  quantity int default 1,
  cost_price decimal(10,2) not null, -- What garage pays
  sell_price decimal(10,2) not null, -- What customer pays
  line_total decimal(10,2) generated always as (quantity * sell_price) stored,

  -- Status
  status text default 'pending', -- pending, ordered, received, fitted

  -- Who added it
  added_by text
);

-- 10. Create Job Labor Table (Labor entries for each job)
create table if not exists public.garage_job_labor (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  job_id uuid references public.garage_job_cards(id) on delete cascade,

  -- Labor Details
  description text not null,
  technician_id uuid references public.garage_staff(id),
  technician_name text,

  -- Time & Cost
  hours decimal(4,2) not null,
  hourly_rate decimal(10,2) default 60.00,
  line_total decimal(10,2) generated always as (hours * hourly_rate) stored,

  -- When
  work_date date default current_date,
  start_time time,
  end_time time
);

-- Toggle Row Level Security (RLS)
alter table public.garage_staff enable row level security;
create policy "Allow public read staff" on public.garage_staff for select using (true);
create policy "Allow public insert staff" on public.garage_staff for insert with check (true);
create policy "Allow public update staff" on public.garage_staff for update using (true);
create policy "Allow public delete staff" on public.garage_staff for delete using (true);

alter table public.garage_services enable row level security;
create policy "Allow public read services" on public.garage_services for select using (true);
create policy "Allow public insert services" on public.garage_services for insert with check (true);
create policy "Allow public update services" on public.garage_services for update using (true);
create policy "Allow public delete services" on public.garage_services for delete using (true);

alter table public.garage_appointments enable row level security;
create policy "Allow public insert appointments" on public.garage_appointments for insert with check (true);
create policy "Allow public read appointments" on public.garage_appointments for select using (true);
create policy "Allow public update appointments" on public.garage_appointments for update using (true);

alter table public.garage_settings enable row level security;
create policy "Allow public read settings" on public.garage_settings for select using (true);
create policy "Allow public update settings" on public.garage_settings for update using (true);
create policy "Allow public insert settings" on public.garage_settings for insert with check (true);

alter table public.garage_dvi enable row level security;
create policy "Allow public read dvi" on public.garage_dvi for select using (true);
create policy "Allow public insert dvi" on public.garage_dvi for insert with check (true);
create policy "Allow public update dvi" on public.garage_dvi for update using (true);

alter table public.garage_signatures enable row level security;
create policy "Allow public read signatures" on public.garage_signatures for select using (true);
create policy "Allow public insert signatures" on public.garage_signatures for insert with check (true);

alter table public.garage_feedback enable row level security;
create policy "Allow public read feedback" on public.garage_feedback for select using (true);
create policy "Allow public insert feedback" on public.garage_feedback for insert with check (true);

alter table public.garage_job_cards enable row level security;
create policy "Allow public read job_cards" on public.garage_job_cards for select using (true);
create policy "Allow public insert job_cards" on public.garage_job_cards for insert with check (true);
create policy "Allow public update job_cards" on public.garage_job_cards for update using (true);
create policy "Allow public delete job_cards" on public.garage_job_cards for delete using (true);

alter table public.garage_job_parts enable row level security;
create policy "Allow public read job_parts" on public.garage_job_parts for select using (true);
create policy "Allow public insert job_parts" on public.garage_job_parts for insert with check (true);
create policy "Allow public update job_parts" on public.garage_job_parts for update using (true);
create policy "Allow public delete job_parts" on public.garage_job_parts for delete using (true);

alter table public.garage_job_labor enable row level security;
create policy "Allow public read job_labor" on public.garage_job_labor for select using (true);
create policy "Allow public insert job_labor" on public.garage_job_labor for insert with check (true);
create policy "Allow public update job_labor" on public.garage_job_labor for update using (true);
create policy "Allow public delete job_labor" on public.garage_job_labor for delete using (true);

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Insert Mechanics
insert into public.garage_staff (name, role, bio, specialties)
select 'Mike Grease', 'Head Mechanic', 'Expert in engine diagnostics and performance tuning with 15 years experience.', ARRAY['Diagnostics', 'Engine']
where not exists (select 1 from public.garage_staff limit 1);

insert into public.garage_staff (name, role, bio, specialties)
select 'Tom Spanner', 'Bodywork Specialist', 'Master of dent removal and paint restoration.', ARRAY['Bodywork', 'Paint']
where not exists (select 1 from public.garage_staff where name = 'Tom Spanner');

insert into public.garage_staff (name, role, bio, specialties)
select 'Sarah Spark', 'Auto Electrician', 'Specialist in modern vehicle electronics and hybrid systems.', ARRAY['Electronics', 'Hybrid']
where not exists (select 1 from public.garage_staff where name = 'Sarah Spark');

-- Insert Services
insert into public.garage_services (category, name, price_text, duration_min, description)
values 
('Service', 'Full Service', '£180', 180, 'Comprehensive check including oil, filters, and safety inspection.'),
('Service', 'Interim Service', '£100', 90, 'Essential maintenance for high-mileage drivers.'),
('Repair', 'Brake Pad Replacement', '£120+', 60, 'Front or rear brake pads replaced with premium parts.'),
('Inspection', 'MOT Test', '£54.85', 60, 'Standard UK Ministry of Transport test.'),
('Cleaning', 'Premium Valet', '£40', 45, 'Inside and out cleaning service while we work on your car.')
on conflict do nothing;

-- Set default admin PIN (CHANGE THIS after first login!)
insert into public.garage_settings (key, value)
values ('admin_pin', 'admin2025')
on conflict (key) do nothing;
