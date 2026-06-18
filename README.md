# Mohamed Next.js Boilerplate

قالب Next.js احترافي قابل لإعادة الاستخدام للمتاجر، الفنادق، الأكاديميات، أنظمة الحجز، لوحات الإدارة والمواقع الخدمية.

## التقنيات

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- PostgreSQL (لاحقًا)
- Prisma ORM (لاحقًا)
- Better Auth (لاحقًا)

## متطلبات التشغيل

- Node.js 20.9+
- npm 10+
- PostgreSQL 15+ (للحزم القادمة)

## التثبيت

```bash
git clone <repository-url>
cd mohamed-boilerplate
npm install
cp .env.example .env
```

## التشغيل المحلي

```bash
npm run dev
```

ثم افتح [http://localhost:3000](http://localhost:3000).

## أوامر مفيدة

```bash
npm run lint
npm run build
npm run typecheck
npm run db:generate
npm run db:migrate
npm run db:seed
npm run test:e2e
```

## الحالة الحالية

- [x] الحزمة 0: مواصفات القالب (`BOILERPLATE-SPEC.md`)
- [x] الحزمة 1: مشروع Next.js يعمل محليًا
- [x] الحزمة 2: الهيكل والتنظيم الاحترافي
- [ ] الهوية البصرية وRTL المتقدم
- [ ] PostgreSQL وPrisma
- [ ] Better Auth
- [ ] الأدوار والصلاحيات
- [ ] لوحة التحكم الكاملة
- [ ] SEO وPWA الكامل
- [ ] Audit Logs
- [ ] الاختبارات

## التوثيق

- `BOILERPLATE-SPEC.md` — مواصفات القالب
- `ARCHITECTURE.md` — هيكل المشروع
- `AGENTS.md` — تعليمات أدوات الذكاء الاصطناعي
- `CHANGELOG.md` — سجل التغييرات

## الترخيص

استخدم هذا القالب في مشاريعك الخاصة وخصّصه حسب احتياجك.
