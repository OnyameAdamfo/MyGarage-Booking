# MyGarage - Professional Garage Management & Booking System

A full-stack garage management SaaS built with Next.js and Supabase. Enables independent garages to manage bookings, track jobs, run digital vehicle inspections, and provide customers with real-time repair tracking.

## Key Features

- **Online Booking** - Customers book services via a 2-week calendar with real-time availability
- **Workshop CRM** - Full job card management with parts, labour tracking, and cost breakdowns
- **Digital Vehicle Inspection (DVI)** - Traffic-light inspection system sent to customers via WhatsApp
- **Live Repair Tracking** - Customers track their vehicle's repair progress online
- **Free MOT History** - Official UK GOV.UK MOT data lookup for any vehicle
- **Admin Dashboard** - PIN-protected management with schedule, analytics, and marketing tools
- **Subscription Tiers** - Trial, Starter, Professional, Enterprise with feature gating
- **Customer Feedback** - Post-service star ratings with Google Review prompts

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19)
- **Database:** Supabase (PostgreSQL)
- **Styling:** Vanilla CSS with glass-morphism design system
- **Icons:** Lucide React
- **Auth:** BCrypt PIN-based access with rate limiting

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
   MOT_API_KEY=your_dvsa_api_key  # Optional - for MOT history lookup
   ```

3. Run the database setup:
   - Execute `GARAGE_SETUP.sql` in your Supabase SQL editor

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Demo Mode

Add `?admin=MYGARAGE2025` to any URL to unlock all features for demonstrations.

## Project Structure

- `app/` - Next.js App Router pages (20+ routes)
- `components/` - Reusable UI components
- `lib/config.ts` - Main configuration (branding, pricing, operations)
- `lib/subscription.ts` - Subscription tier and feature gating logic
- `lib/security.ts` - PIN authentication and rate limiting
- `public/` - Static assets and images

## Deployment

- **Vercel:** Deploy directly (Next.js native support)
- **Hostinger:** See [DEPLOY_TO_HOSTINGER.md](./DEPLOY_TO_HOSTINGER.md)
- **Self-hosted:** Node.js 18+ required

## Configuration

Edit `lib/config.ts` to customise for each garage client:
- Business name, phone, email, address
- Theme colours and branding
- Currency and locale
- Workshop bay capacity
- Labour rates

## Documentation

- **Deployment:** [DEPLOY_TO_HOSTINGER.md](./DEPLOY_TO_HOSTINGER.md)
- **Cost Analysis:** [COST_AND_SCALING.md](./COST_AND_SCALING.md)
- **Database Schema:** [GARAGE_SETUP.sql](./GARAGE_SETUP.sql)
- **PIN Setup:** [README_Setup_PIN.md](./README_Setup_PIN.md)
