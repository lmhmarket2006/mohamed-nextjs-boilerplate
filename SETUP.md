# دليل الإعداد الكامل

## 1. المتطلبات

- Node.js 20.9+
- npm 10+
- PostgreSQL (محلي أو [Neon](https://neon.tech) مجاني)

## 2. إعداد سريع (Windows)

```powershell
cd mohamed-boilerplate
npm run setup
```

يُنشئ `.env`، يطبّق المخطط، يزرع البيانات، ويبني المشروع.

## 3. قاعدة البيانات

### خيار أ — Neon (موصى به)

1. أنشئ مشروعًا على https://console.neon.tech
2. انسخ Connection string
3. ضعه في `.env`:

```env
DATABASE_URL="postgresql://USER:PASS@HOST/neondb?sslmode=require"
```

### خيار ب — PostgreSQL محلي

```powershell
psql -U postgres -c "CREATE DATABASE mohamed_boilerplate;"
```

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/mohamed_boilerplate?schema=public"
```

### أوامر قاعدة البيانات

```bash
npm run db:generate
npx prisma db push      # أو npm run db:migrate
npm run db:seed
npm run db:studio
```

## 4. التشغيل

```bash
npm run dev
```

| | |
|---|---|
| الرابط | http://localhost:3000 |
| البريد | `admin@example.com` |
| كلمة المرور | `ChangeThisPassword123` |

## 5. Resend (البريد)

1. https://resend.com → API Key
2. أضف في `.env`:

```env
RESEND_API_KEY="re_..."
EMAIL_FROM="onboarding@yourdomain.com"
```

بدون المفاتيح: البريد يُطبع في terminal (وضع dev).

## 6. Stripe (الفوترة)

1. https://dashboard.stripe.com
2. أنشئ منتجين: Pro و Enterprise
3. أضف في `.env`:

```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_PRICE_PRO="price_..."
STRIPE_PRICE_ENTERPRISE="price_..."
```

4. Webhook محلي:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

انسخ `whsec_...` إلى `STRIPE_WEBHOOK_SECRET`.

## 7. GitHub Template

```powershell
gh auth login
npm run setup:github
```

ثم فعّل **Template repository** من إعدادات المستودع على GitHub.

## 8. CI

Workflow جاهز في `.github/workflows/ci.yml` — يعمل تلقائيًا عند push إلى `main`.

## 9. أوامر مفيدة

```bash
npm run dev
npm run build
npm run typecheck
npm run lint
npm run test:e2e
npm run setup
npm run setup:github
```
