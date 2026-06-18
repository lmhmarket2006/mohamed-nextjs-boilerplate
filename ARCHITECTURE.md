# Architecture

## Folder Structure

```text
src/
├── app/                 # App Router routes and layouts
├── components/          # UI and feature components
├── config/              # Site, navigation, permissions, env helpers
├── lib/                 # Auth, database, validations, actions, logger
├── hooks/               # Client hooks
├── types/               # Shared TypeScript types
└── generated/           # Generated code (Prisma client)
```

## Route Groups

- `(marketing)` — الصفحات العامة
- `(auth)` — تسجيل الدخول والتسجيل
- `(dashboard)` — لوحة المستخدم
- `admin` — لوحة الإدارة

## Adding a New Module

1. أضف الجداول في `prisma/schema.prisma`
2. نفّذ migration
3. أنشئ `src/lib/<module>/`
4. أضف Server Actions في `src/lib/actions/`
5. أضف الصلاحيات في `src/config/permissions.ts`
6. أنشئ الصفحات تحت `src/app/`
7. سجّل العمليات في Audit Log

## Adding a Permission

1. أضف المورد أو الإجراء في `src/config/permissions.ts`
2. اربط الصلاحية بالأدوار في seed
3. استخدم `requirePermission()` على الخادم
4. أخفِ عناصر الواجهة غير المصرح بها

## Protected Routes

1. استخدم proxy/middleware للتوجيه الخفيف فقط
2. افحص الجلسة داخل Server Components وActions
3. افحص الصلاحيات قبل أي عملية حساسة

## Prisma Usage

- Schema: `prisma/schema.prisma`
- Client output: `src/generated/prisma`
- Migrations: `npx prisma migrate dev`
- Seed: `npm run db:seed`

## Audit Logging

سجّل فقط:

- من قام بالعملية
- نوع العملية
- المورد والمعرّف
- القيم قبل/بعد (بدون بيانات حساسة)
- IP وUser Agent
- التاريخ والوقت

لا تسجّل كلمات المرور أو tokens أو أسرار.
