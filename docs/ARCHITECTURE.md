# Namma Auto Mudipu — Architecture & Database Design

## 1. Information Architecture

### Public Website Routes (SEO-friendly, Mobile-First, English + Kannada)
- `/` — Homepage (Split Hero with Fare Search, Trust Strip, Popular Routes, Categories, Services, Meet Your Driver, Approved Reviews if any, Footer)
- `/destinations` — Searchable destination directory with category filters, sorting (distance/fare), Kannada & alternate names
- `/destinations/[slug]` — Individual destination fare & details page (structured data, WhatsApp/Call/Request Ride actions)
- `/fare-calculator` — Interactive fare calculator (saved routes + custom distance estimate with clear disclaimer)
- `/services` — Local autorickshaw services overview
- `/about` — Driver & service story, service areas, vehicle details
- `/contact` — Direct Call, WhatsApp, and lightweight Ride Request form

### Private Admin Routes (Protected by Supabase Auth + RLS)
- `/admin/login` — Secure driver login
- `/admin` — Mobile-first Dashboard Overview (Today's earnings, rides, expenses, net surplus, availability toggle, 7-day chart, quick actions)
- `/admin/rides` — Quick Offline/Online Ride Recording + Ride History
- `/admin/end-of-day` — End-of-day aggregated entry with duplicate-prevention delta calculation
- `/admin/bookings` — Website ride requests (Pending / Confirmed / Completed / Cancelled / Declined)
- `/admin/destinations` — Destination & Category CRUD
- `/admin/fares` — Fare settings, rounding rules, and fare change history
- `/admin/earnings` — Daily, weekly, monthly Cash/UPI summaries
- `/admin/expenses` — Expense recording & categorization
- `/admin/services` — Services & Website Content / Driver Profile / Reviews management
- `/admin/reports` — Date-range reports & CSV export
- `/admin/settings` — Business settings, phone/WhatsApp, SEO metadata

## 2. Design System Tokens
- Primary background: `#FFFFFF`
- Secondary background: `#F6F7F8`
- Brand yellow: `#FFC928`
- Primary text: `#171717`
- Secondary text: `#667085`
- Border colour: `#E5E7EB`
- Success colour: `#15803D`
- Fonts: `Inter` (English), `Noto Sans Kannada` (Kannada)
- 8-point spacing scale, 12-column desktop grid, >=44px touch targets for accessibility.
