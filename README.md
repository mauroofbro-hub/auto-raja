# Namma Auto Mudipu

Mobile-first local autorickshaw service website and personal business management system for an independent autorickshaw driver operating in **Mudipu, Mangalore, Karnataka, India**.

## Tech Stack
- **Framework**: Next.js (App Router), React, TypeScript
- **Styling**: Tailwind CSS, Lucide Icons, Inter + Noto Sans Kannada fonts
- **Backend & Auth**: Supabase (PostgreSQL, Row Level Security, Auth, Storage)

## Public Pages
- `/` — Homepage (Split Hero Fare Search, Popular Routes, Categories, Services, Meet Your Driver, Approved Reviews)
- `/destinations` & `/destinations/[slug]` — Ride Planner & Searchable Destination Directory (One Way, Round Trip, Wait & Return, Return Later, Waiting Charges, Advance Request)
- `/fare-calculator` — Two-column Fare Calculator with itemized breakdown & WhatsApp/Call actions
- `/services` — Local autorickshaw services
- `/about` — Driver profile, Our Story, Why Choose Us, Our Autorickshaw, Service Areas, Privacy Policy
- `/contact` — Direct Call, WhatsApp, vCard `.vcf` download, Web Share, and Scannable QR Code

## Private Admin Dashboard (`/admin`)
- `/admin/login` — Driver authentication
- `/admin` — Daily KPIs, Availability Switch, 7-Day Earnings Chart, Quick Actions
- `/admin/rides` — Quick Offline/Online Ride Recording & End-of-Day Reconciliation (prevents duplicate counting)
- `/admin/bookings` — Advance Booking Request Management (Confirm, Decline, Complete)
- `/admin/finances` — Monthly Cash/UPI Earnings, Expenses, Operating Surplus
- `/admin/reports` — Date-range Analytics & CSV Export
- `/admin/destinations` — Destinations & Categories CRUD
- `/admin/fares` — Centralized Fare Settings & Change History
- `/admin/cms` — Website Content, Services & Genuine Reviews Management
- `/admin/media` — Centralized Media Library (Supabase Storage `public-assets`)
- `/admin/settings` — Driver Profile, Business Settings, Service Areas, SEO Settings

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_SITE_URL=https://your-production-domain.com
   ```
3. Run all SQL migrations in `supabase/migrations/` in order (`0001` through `0005`), followed by `supabase/seed.sql`.
4. Create an admin user in Supabase Auth and insert their user `id` into `public.admin_profiles`.
5. Run development server:
   ```bash
   npm run dev
   ```
6. Run unit tests & production build:
   ```bash
   node --test tests/fare-engine.test.ts
   npm run build
   ```
