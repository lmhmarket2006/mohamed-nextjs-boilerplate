# SaaS Multi-Tenancy, Billing & Email

## Organizations (Multi-Tenancy)

Each user gets a default **Organization** on signup. Users can:

- Create additional organizations
- Switch active organization via header switcher (cookie: `active-org-id`)
- Manage members implicitly through org roles: `OWNER`, `ADMIN`, `MEMBER`

### Key files

- `prisma/schema.prisma` — `Organization`, `OrganizationMember`, `Subscription`
- `src/lib/organizations/` — slug, active org cookie, default org creation
- `src/lib/actions/organizations.actions.ts` — CRUD + switch
- `/organizations` — list and create organizations

## Billing (Stripe)

Plans: `FREE`, `PRO`, `ENTERPRISE` (`src/config/billing.ts`)

### Setup

1. Create products/prices in Stripe Dashboard
2. Add to `.env`:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `STRIPE_PRICE_PRO`
   - `STRIPE_PRICE_ENTERPRISE`
3. Webhook endpoint: `POST /api/stripe/webhook`
4. Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

### Flow

- `/billing` — view plans, upgrade via Checkout
- Webhook updates `Subscription` per organization
- Billing portal for subscription management

## Email (Resend)

When `RESEND_API_KEY` and `EMAIL_FROM` are set:

- Email verification on signup is enabled
- Password reset emails are sent via Resend

Without keys, emails are logged to console (dev mode).

### Setup

1. Create account at https://resend.com
2. Verify domain or use `onboarding@resend.dev` for testing
3. Add `RESEND_API_KEY` and `EMAIL_FROM` to `.env`

## GitHub Template

After pushing to GitHub:

1. Repository → Settings → General
2. Enable **Template repository**
3. Users click **Use this template** to start new projects
