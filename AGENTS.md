# Agent Instructions

- Use TypeScript strict mode.
- Avoid `any` unless absolutely necessary.
- Server Components are the default.
- Do not add `"use client"` without a clear need.
- Keep sensitive operations on the server.
- Use Zod for validation when forms and env parsing are added.
- Protect admin operations with permissions on the server.
- Design Mobile First with native RTL support.
- Never commit secrets or real credentials.
- Run `npm run lint` and `npm run build` after meaningful changes.
- Do not add domain-specific modules (products, rooms, courses, bookings) to the base boilerplate.
