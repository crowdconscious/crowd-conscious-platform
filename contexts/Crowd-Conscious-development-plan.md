# Crowd Conscious Platform - Development Context Document

# 🚨 CRITICAL: Next.js App Router - NOT React

## THIS IS A NEXT.JS 14 APP USING APP ROUTER - NEVER USE REACT PATTERNS

### MANDATORY RULES:

1. **NEVER use React Router** - Use Next.js navigation
2. **NEVER use useState/useEffect in server components** - Add "use client" directive
3. **NEVER use pages/ directory patterns** - Everything is in app/
4. **NEVER import React directly** - Next.js handles this
5. **ALWAYS use route.ts for API routes** - Not .js or .tsx

### File Structure Requirements:

- Server Components (default): `app/page.tsx`, `app/layout.tsx`
- Client Components: Must have `"use client"` at the top
- API Routes: `app/api/*/route.ts` with export async function GET/POST/etc
- Metadata: Export const metadata in page.tsx files
- Loading states: `loading.tsx` in route folders
- Error boundaries: `error.tsx` with "use client"

### Common Mistakes to AVOID:

❌ import { BrowserRouter } from 'react-router-dom'
✅ import { useRouter } from 'next/navigation'

❌ const router = createBrowserRouter()
✅ const router = useRouter()

❌ <Link to="/path">
✅ <Link href="/path">

❌ pages/api/stripe.js
✅ app/api/stripe/route.ts

❌ getServerSideProps / getStaticProps
✅ Direct data fetching in server components

### Client Component Template:

```typescript
"use client" // MUST BE FIRST LINE

import { useState } from 'react'

export default function ComponentName() {
  // Client-side logic here
}
Server Component Template:
// NO "use client" directive
import { Suspense } from 'react'

export default async function Page() {
  // Can fetch data directly
  const data = await fetch('...')

  return <div>{/* JSX */}</div>
}
API Route Template:
typescript// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  return NextResponse.json({ data: 'example' })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  return NextResponse.json({ success: true })
}

_Version 2.0 - Complete Platform Architecture_

## 🎯 Vision Statement

Crowd Conscious is a community-driven action platform where hyper-local communities organize, validate, and execute impactful initiatives. Communities can identify needs, propose actions, secure brand sponsorships, and measure real-world impact through a transparent governance system. Future integration with Web3 will enable communities to emit NFT-style stablecoins for funding and validation.

## 🏗️ Core Architecture

### Platform Hierarchy

```

Platform (Admin Controlled)
├── Communities (Self-Governed)
│ ├── Stakeholders (Members with Roles)
│ ├── Needs (Funding Requirements)
│ ├── Actions (Events/Challenges/Polls)
│ └── Governance (Decision Making)
├── Brands (Sponsors)
│ ├── Sponsorships
│ └── Certifications
└── Impact Metrics (Platform-Wide)

````

## 📊 Database Schema (Refined)

### Core Tables

#### 1. users

```sql
- id (uuid, primary key)
- email (text, unique)
- full_name (text)
- avatar_url (text)
- user_type (enum: 'individual', 'brand', 'admin')
- wallet_address (text) -- For future Web3
- created_at (timestamp)
- settings (jsonb) -- {theme: 'light/dark', notifications: {}}
````

#### 2. communities

```sql
- id (uuid, primary key)
- name (text, unique, required)
- slug (text, unique) -- URL-friendly identifier
- description (text)
- mission_statement (text)
- creator_id (uuid, references users.id)
- core_values (text[], min 3, max 5)
- location (geography) -- For geo-based discovery
- member_count (integer, default 1)
- treasury_balance (decimal, default 0)
- logo_url (text)
- cover_image_url (text)
- is_active (boolean, default true)
- is_verified (boolean, default false) -- Admin verification
- invitation_settings (jsonb)
  -- {
  --   type: 'open' | 'application' | 'invite_only',
  --   max_members: number,
  --   auto_approve: boolean
  -- }
- created_at (timestamp)
- updated_at (timestamp)
```

#### 3. community_members

```sql
- id (uuid, primary key)
- community_id (uuid, references communities.id, cascade delete)
- user_id (uuid, references users.id)
- role (enum: 'founder', 'admin', 'moderator', 'validator', 'member')
- voting_power (integer, default 1)
- reputation_score (integer, default 0)
- joined_at (timestamp)
- last_active (timestamp)
- contributions_count (integer, default 0)
- UNIQUE(community_id, user_id)
```

#### 4. community_questionnaires

```sql
- id (uuid, primary key)
- community_id (uuid, references communities.id, unique)
- questions (jsonb[])
  -- [{
  --   id: string,
  --   question: string,
  --   type: 'multiple_choice' | 'scale' | 'text',
  --   options?: string[],
  --   weight: number,
  --   required: boolean
  -- }]
- passing_score (integer, 0-100)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 5. community_needs

```sql
- id (uuid, primary key)
- community_id (uuid, references communities.id)
- title (text, required)
- description (text)
- category (enum: 'infrastructure', 'education', 'health', 'environment', 'social')
- funding_goal (decimal, required)
- current_funding (decimal, default 0)
- deadline (timestamp)
- impact_metrics (jsonb)
  -- {
  --   beneficiaries: number,
  --   timeline: string,
  --   measurable_outcomes: string[]
  -- }
- status (enum: 'draft', 'proposed', 'validated', 'funded', 'in_progress', 'completed')
- priority (enum: 'critical', 'high', 'medium', 'low')
- created_by (uuid, references users.id)
- validated_by (uuid[], references users.id)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 6. actions

```sql
- id (uuid, primary key)
- community_id (uuid, references communities.id)
- need_id (uuid, references community_needs.id, nullable)
- type (enum: 'event', 'challenge', 'poll', 'initiative', 'campaign')
- title (text, required)
- description (text)
- location (geography) -- For location-based actions
- virtual_link (text) -- For online events
- impact_goals (jsonb)
  -- {
  --   target_participants: number,
  --   expected_outcomes: string[],
  --   success_metrics: object
  -- }
- required_validators (integer, default 3)
- current_validations (integer, default 0)
- participation_count (integer, default 0)
- status (enum: 'proposed', 'validating', 'approved', 'active', 'completed', 'cancelled')
- start_date (timestamp)
- end_date (timestamp)
- created_by (uuid, references users.id)
- created_at (timestamp)
- completed_at (timestamp)
- completion_report (jsonb) -- Final impact data
```

#### 7. brand_profiles

```sql
- id (uuid, primary key)
- user_id (uuid, references users.id, unique)
- company_name (text, required)
- industry (text)
- website (text)
- description (text)
- logo_url (text)
- verification_status (enum: 'pending', 'verified', 'rejected')
- verification_documents (jsonb)
- sustainability_commitments (text[])
- total_sponsored (decimal, default 0)
- communities_supported (integer, default 0)
- created_at (timestamp)
```

#### 8. sponsorships

```sql
- id (uuid, primary key)
- brand_id (uuid, references brand_profiles.id)
- community_id (uuid, references communities.id)
- need_id (uuid, references community_needs.id)
- amount (decimal, required)
- platform_fee (decimal) -- 15% commission
- net_amount (decimal) -- amount - platform_fee
- payment_status (enum: 'pending', 'processing', 'completed', 'failed')
- stripe_payment_id (text)
- impact_report_due (timestamp)
- created_at (timestamp)
- completed_at (timestamp)
```

#### 9. certifications

```sql
- id (uuid, primary key)
- brand_id (uuid, references brand_profiles.id)
- community_id (uuid, references communities.id)
- sponsorship_ids (uuid[], references sponsorships.id)
- certification_type (enum: 'bronze', 'silver', 'gold', 'platinum')
- badge_url (text)
- issued_at (timestamp)
- valid_until (timestamp)
- impact_summary (jsonb)
- verification_hash (text) -- For blockchain verification
```

#### 10. platform_settings

```sql
- id (uuid, primary key)
- setting_key (text, unique)
- setting_value (jsonb)
- updated_by (uuid, references users.id)
- updated_at (timestamp)
```

## 🎨 UI/UX Design System

### Design Principles

1. **Mobile-First Responsive Design**
2. **Accessibility (WCAG 2.1 AA)**
3. **Glassmorphism with High Contrast**
4. **Micro-animations for Engagement**
5. **Progressive Disclosure**

### Color Palette

```css
/* Light Mode */
--primary: #2563eb; /* Blue */
--secondary: #10b981; /* Green */
--accent: #f59e0b; /* Amber */
--background: #ffffff;
--surface: #f9fafb;
--text-primary: #111827;
--text-secondary: #6b7280;

/* Dark Mode */
--primary-dark: #3b82f6;
--secondary-dark: #34d399;
--accent-dark: #fbbf24;
--background-dark: #0f172a;
--surface-dark: #1e293b;
--text-primary-dark: #f9fafb;
--text-secondary-dark: #94a3b8;

/* Core Value Colors */
--clean-air: #87ceeb;
--clean-water: #4682b4;
--safe-cities: #ff6b6b;
--zero-waste: #4ecdc4;
--fair-trade: #95e77e;
```

### Typography

```css
/* Headings */
--font-heading: "Inter", sans-serif;
--font-body: "Inter", sans-serif;

/* Mobile Sizes */
--text-xs: 0.75rem; /* 12px */
--text-sm: 0.875rem; /* 14px */
--text-base: 1rem; /* 16px */
--text-lg: 1.125rem; /* 18px */
--text-xl: 1.25rem; /* 20px */
--text-2xl: 1.5rem; /* 24px */

/* Minimum Touch Target: 44x44px */
```

### Component Library

#### 1. Cards

```jsx
<Card
  variant="glass|solid|outline"
  elevation="sm|md|lg"
  interactive={true}
>
  <!-- Glassmorphism effect -->
  backdrop-filter: blur(12px);
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.2);
</Card>
```

#### 2. Buttons

```jsx
<Button
  variant="primary|secondary|ghost|danger"
  size="sm|md|lg"
  loading={false}
  icon={IconComponent}
>
  <!-- Minimum height: 44px for mobile -->
  <!-- Clear hover/active states -->
</Button>
```

#### 3. Navigation

```jsx
<BottomNav> <!-- Mobile -->
  <NavItem icon active />
</BottomNav>

<Sidebar> <!-- Desktop -->
  <NavGroup />
</Sidebar>
```

## 🔄 User Flows

### 1. Individual User Flow

```mermaid
Start → Onboarding → Browse Communities →
→ Apply/Join → Complete Questionnaire →
→ Become Stakeholder → Participate in Actions →
→ Validate Proposals → Earn Reputation →
→ Unlock Governance Rights
```

### 2. Community Creator Flow

```mermaid
Create Community → Define Core Values →
→ Set Invitation Rules → Create Questionnaire →
→ Post First Need → Invite Members →
→ Validate Actions → Track Impact →
→ Attract Sponsors → Issue Certifications
```

### 3. Brand Flow

```mermaid
Brand Registration → Verification →
→ Browse Communities → Discover Needs →
→ Propose Sponsorship → Payment (Stripe) →
→ Track Impact → Receive Certification →
→ Display Badge → Renewal
```

### 4. Admin Flow

```mermaid
Admin Dashboard → Monitor Communities →
→ Verify Brands → Review Content →
→ Track Revenue → Manage Platform Settings →
→ Generate Reports → Handle Disputes
```

## 🛠️ Technical Implementation

### API Structure

```javascript
// API Routes
/api/
  /auth/          # Authentication
  /communities/   # Community CRUD
  /actions/       # Action management
  /sponsorships/  # Brand sponsorships
  /admin/         # Admin operations
  /webhooks/      # Stripe, etc.
```

### Supabase Configuration

```javascript
// Row Level Security Policies
- Users can read public communities
- Members can read/write their community data
- Validators can approve actions
- Admins have platform-wide access
- Brands can only sponsor verified communities

// Real-time Subscriptions
- Action validations
- Sponsorship updates
- Community member changes
- Chat/comments
```

### Stripe Integration

```javascript
// Payment Flows
1. Brand selects sponsorship amount
2. Create PaymentIntent with 15% platform fee
3. Process payment
4. Update sponsorship status
5. Transfer funds to community (minus fee)
6. Generate invoice/receipt
```

### Maps Integration

```javascript
// Location Features
1. Community geo-boundaries
2. Action locations
3. Member proximity matching
4. Impact heat maps
5. Brand presence visualization
```

## 📱 Mobile App Strategy

### Flutter Architecture

```dart
// Shared Codebase Structure
lib/
  /core/          # Shared business logic
  /features/      # Feature modules
  /widgets/       # Reusable components
  /services/      # API, storage, etc.
  /models/        # Data models
  /routes/        # Navigation
```

### Platform-Specific Features

- **iOS**: Apple Pay, Push Notifications, Widgets
- **Android**: Google Pay, Material You, App Shortcuts
- **Web**: PWA capabilities, SEO optimization

## 🔗 Web3 Roadmap

### Phase 1: Preparation (Current)

- Wallet address field in user profiles
- Immutable impact records
- Verification hashes for certifications

### Phase 2: Integration (6 months)

- Wallet connection (MetaMask, WalletConnect)
- Community tokens (ERC-20)
- NFT certifications
- On-chain governance voting

### Phase 3: Full DApp (12 months)

- Smart contract deployment
- Decentralized storage (IPFS)
- DAO structure for communities
- Cross-chain compatibility

## ✅ Pre-Deployment Checklist

### Essential Features

- [ ] User authentication (email/social)
- [ ] Community creation wizard
- [ ] Member application system
- [ ] Action proposal and validation
- [ ] Brand registration and verification
- [ ] Sponsorship payment flow
- [ ] Basic admin panel
- [ ] Mobile responsive design
- [ ] Dark/light mode with readable text

### Security

- [ ] Input validation
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] Rate limiting
- [ ] Secure API endpoints
- [ ] Environment variables

### Performance

- [ ] Image optimization
- [ ] Lazy loading
- [ ] Database indexing
- [ ] Caching strategy
- [ ] CDN setup

### Legal/Compliance

- [ ] Terms of Service
- [ ] Privacy Policy
- [ ] GDPR compliance
- [ ] Payment regulations
- [ ] Content moderation

## 🚀 Next Steps

### Immediate Actions (Week 1)

1. Fix text legibility in dark/light modes
2. Implement mobile-first navigation
3. Complete user onboarding flow
4. Set up Stripe payment processing
5. Create admin dashboard MVP

### Short-term (Month 1)

1. Launch beta with 5 test communities
2. Implement Maps for local discovery
3. Build brand verification system
4. Create impact reporting dashboard
5. Mobile app prototype

### Medium-term (Quarter 1)

1. Public launch
2. Flutter app deployment
3. Advanced analytics
4. API documentation
5. Community governance tools

## 📋 Information Needed

To proceed effectively, please provide:

1. **Screenshots of current UI** (especially problematic areas)
2. **Supabase schema** (current tables and RLS policies)
3. **Stripe configuration** (product/price setup)
4. **Maps API key type** (Google Maps, Mapbox, etc.)
5. **Brand examples** (target sponsors)
6. **Community examples** (use cases)
7. **Design preferences** (inspiration sites/apps)
8. **Launch timeline** (hard deadlines)

## 🎯 Success Metrics

### Platform KPIs

- Active communities: 100+ in 6 months
- Member engagement: 60% weekly active
- Brand sponsorships: $10K+ monthly
- Impact actions: 500+ completed
- Platform revenue: 15% commission sustained

### Technical KPIs

- Page load: <2s on 3G
- Uptime: 99.9%
- Mobile score: 95+ (Lighthouse)
- User retention: 40% (30-day)

---

## Usage in Cursor

Add this entire document to your Cursor context with:

```
@crowd-conscious-context.md
```

Reference specific sections:

- `@crowd-conscious-context.md #Database Schema`
- `@crowd-conscious-context.md #User Flows`
- `@crowd-conscious-context.md #UI/UX Design System`

This living document should be updated as the platform evolves.
