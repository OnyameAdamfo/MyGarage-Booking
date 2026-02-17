-- Add DVI (Digital Vehicle Inspection) table
create table if not exists public.garage_dvi (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  appointment_id uuid references public.garage_appointments(id) not null,
  
  -- Inspection Items (JSONB for flexibility)
  -- Structure: [{ category: 'Tyres', items: [{ name: 'NSF Tyre', status: 'green', notes: '4mm' }] }]
  inspection_data jsonb default '[]'::jsonb,
  
  technician_name text,
  status text default 'draft', -- 'draft', 'sent', 'approved'
  
  -- Media (Optional, simple array of URLs)
  media_urls text[]
);

-- RLS
alter table public.garage_dvi enable row level security;
create policy "Allow public all dvi" on public.garage_dvi for all using (true);
