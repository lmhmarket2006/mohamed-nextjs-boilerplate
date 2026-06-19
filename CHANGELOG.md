# Changelog

## [2.0.0] — Enterprise Foundation

### Added
- Organization member invites (email + accept flow)
- Team management (promote, remove, revoke invites)
- Plan limits enforcement (members, orgs, invites)
- Onboarding wizard after signup
- 2FA (TOTP) via Better Auth
- Active session management in profile
- Professional landing page with features + pricing
- HTML email templates (verification, reset, invites)
- Docker Compose dev environment
- `ROADMAP.md` and `PRODUCT.md`

### Changed
- Register redirects to `/onboarding` instead of dashboard
- Dashboard requires completed onboarding
- Active org cookie set on signup
- Version bumped to 2.0.0

## [1.0.0] — Initial SaaS release

- Auth, RBAC, admin panel, audit log
- Organizations, Stripe billing, Resend email
- RTL Arabic UI, SEO, PWA, Playwright smoke tests
