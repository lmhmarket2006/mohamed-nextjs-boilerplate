import Link from "next/link";
import { billingPlans, planOrder } from "@/config/billing";
import { siteConfig } from "@/config/site";

const features = [
  {
    title: "مصادقة وأمان",
    description: "Better Auth، 2FA، إدارة الجلسات، وحماية المسارات.",
  },
  {
    title: "SaaS Multi-Tenant",
    description: "مساحات عمل، دعوات أعضاء، حدود الخطط، وتبديل المساحة.",
  },
  {
    title: "فوترة Stripe",
    description: "خطط FREE/PRO/ENTERPRISE مع Checkout وWebhooks.",
  },
  {
    title: "إدارة وصلاحيات",
    description: "RBAC كامل، لوحة إدارة، Audit Log، وإعدادات النظام.",
  },
  {
    title: "جاهز للإنتاج",
    description: "Docker، CI، Playwright، SEO، PWA، وRTL عربي.",
  },
  {
    title: "قابل للتوسع",
    description: "Prisma 7، Server Actions، وهيكل معياري للفرق.",
  },
];

export function LandingPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-16">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-6">
          <p className="inline-flex rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
            Enterprise SaaS Boilerplate v2.0
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            {siteConfig.description}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white dark:bg-white dark:text-black"
            >
              ابدأ مجانًا
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full border px-6 text-sm font-medium"
            >
              تسجيل الدخول
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border bg-muted/30 p-6">
          <p className="text-sm font-medium">لماذا هذا القالب؟</p>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>يوفر 3–6 أشهر تطوير على بنية SaaS كاملة</li>
            <li>مناسب للوكالات، المستقلين، وفرق المنتجات</li>
            <li>قابل للتخصيص لمتاجر، حجوزات، أكاديميات، CRM</li>
          </ul>
        </div>
      </section>

      <section className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold">الميزات الأساسية</h2>
          <p className="mt-2 text-muted-foreground">كل ما تحتاجه لإطلاق SaaS احترافي.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-2xl border p-5">
              <h3 className="font-medium">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold">الخطط</h2>
          <p className="mt-2 text-muted-foreground">نموذج فوترة جاهز داخل القالب.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {planOrder.map((planId) => {
            const plan = billingPlans[planId];
            return (
              <div key={planId} className="rounded-2xl border p-6">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                <p className="mt-4 text-2xl font-semibold">{plan.priceLabel}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature}>• {feature}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
