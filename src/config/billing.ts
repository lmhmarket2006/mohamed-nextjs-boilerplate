export const billingPlans = {
  FREE: {
    id: "FREE" as const,
    name: "مجاني",
    description: "مناسب للبداية والتجربة",
    priceLabel: "0 ر.س / شهر",
    features: ["مستخدم واحد", "مساحة عمل واحدة", "دعم أساسي"],
    stripePriceId: null,
  },
  PRO: {
    id: "PRO" as const,
    name: "احترافي",
    description: "للفرق الصغيرة والمتوسطة",
    priceLabel: "99 ر.س / شهر",
    features: ["5 أعضاء", "تقارير متقدمة", "أولوية دعم"],
    stripePriceId: process.env.STRIPE_PRICE_PRO ?? "",
  },
  ENTERPRISE: {
    id: "ENTERPRISE" as const,
    name: "مؤسسات",
    description: "للمؤسسات ذات الاحتياجات الكبيرة",
    priceLabel: "299 ر.س / شهر",
    features: ["أعضاء غير محدودين", "SLA", "مدير حساب"],
    stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE ?? "",
  },
} as const;

export type BillingPlanId = keyof typeof billingPlans;

export const planOrder: BillingPlanId[] = ["FREE", "PRO", "ENTERPRISE"];
