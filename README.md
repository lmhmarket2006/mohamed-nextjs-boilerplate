# Mohamed Next.js SaaS Boilerplate

قالب **SaaS** احترافي قابل لإعادة الاستخدام: مصادقة، أدوار، صلاحيات، لوحة إدارة، سجل حركات، RTL، PWA، وSEO.

## التقنيات

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- PostgreSQL + Prisma 7
- Better Auth
- React Hook Form + Zod
- Playwright

## المتطلبات

- Node.js 20.9+
- PostgreSQL 15+
- npm 10+

## التثبيت

```bash
git clone https://github.com/lmhmarket2006/mohamed-nextjs-boilerplate.git
cd mohamed-nextjs-boilerplate
npm install
cp .env.example .env
```

**إعداد تلقائي (Windows):**

```powershell
npm run setup
```

راجع [SETUP.md](./SETUP.md) للتفاصيل (Neon، Resend، Stripe، GitHub).

عدّل `.env` وخصوصًا:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/mohamed_boilerplate?schema=public"
BETTER_AUTH_SECRET="至少-32-char-secret"
```

## قاعدة البيانات

```bash
# أنشئ قاعدة البيانات
psql -U postgres -c "CREATE DATABASE mohamed_boilerplate;"

npm run db:generate
npm run db:migrate
npm run db:seed
```

## التشغيل

```bash
npm run dev
```

افتح: http://localhost:3000

## بيانات الدخول التجريبية (بعد seed)

| الحقل | القيمة |
|-------|--------|
| البريد | `admin@example.com` |
| كلمة المرور | القيمة في `ADMIN_PASSWORD` داخل `.env` (افتراضي: `ChangeThisPassword123`) |

## الأوامر

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run db:studio
npm run db:seed
npm run test:e2e
```

## ما يتضمنه القالب (v2.0)

- واجهة عربية RTL + Dark Mode
- تسجيل / دخول / خروج / استعادة كلمة المرور
- **Onboarding wizard** بعد التسجيل
- **2FA** + إدارة الجلسات
- **Resend** للبريد (تحقق + استعادة + دعوات الفريق)
- **Organizations** — multi-tenancy + **دعوات الأعضاء** + حدود الخطط
- **Stripe Billing** — خطط FREE / PRO / ENTERPRISE
- أدوار وصلاحيات تفصيلية (Server-side enforcement)
- لوحة تحكم + لوحة إدارة
- Audit Log
- Landing page احترافية + pricing
- Docker Compose + CI + Playwright

راجع `PRODUCT.md` و`ROADMAP.md` لخارطة الطريق الكاملة.

## الهيكل

راجع `ARCHITECTURE.md` و`BOILERPLATE-SPEC.md`.

## النشر

- **Vercel:** اربط المستودع واضبط env vars
- **Railway:** PostgreSQL + Node service + `npm run db:deploy`
- **Stripe Webhook:** `https://your-domain.com/api/stripe/webhook`

## GitHub Template

```bash
git remote add origin https://github.com/lmhmarket2006/mohamed-nextjs-boilerplate.git
git branch -M main
git push -u origin main
git tag -a v1.0.0 -m "First stable SaaS boilerplate release"
git push origin v1.0.0
```

ثم من GitHub: **Settings → General → Template repository** ✅

## الترخيص

استخدمه وخصّصه حسب مشروعك.
