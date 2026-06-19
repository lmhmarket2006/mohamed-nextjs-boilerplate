import type { KitType } from "@/generated/prisma/client";

export type KitDefinition = {
  type: KitType;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  features: string[];
  route: string;
};

export const kitCatalog: KitDefinition[] = [
  {
    type: "BOOKING",
    slug: "booking",
    nameAr: "نظام الحجوزات",
    nameEn: "Booking Kit",
    descriptionAr: "مواعيد، تقويم، وتأكيدات للعيادات والصالونات.",
    features: ["تقويم", "فترات زمنية", "تأكيد بريد"],
    route: "/kits/booking",
  },
  {
    type: "LMS",
    slug: "lms",
    nameAr: "الأكاديمية",
    nameEn: "LMS Kit",
    descriptionAr: "دورات، دروس، وتتبع تقدم الطلاب.",
    features: ["دورات", "دروس", "شهادات"],
    route: "/kits/lms",
  },
  {
    type: "ECOMMERCE",
    slug: "ecommerce",
    nameAr: "إدارة المتجر",
    nameEn: "E-commerce Kit",
    descriptionAr: "منتجات، طلبات، ومخزون أساسي.",
    features: ["منتجات", "طلبات", "مخزون"],
    route: "/kits/ecommerce",
  },
  {
    type: "MARKETPLACE",
    slug: "marketplace",
    nameAr: "السوق المتعدد",
    nameEn: "Marketplace Kit",
    descriptionAr: "بائعون، عمولات، ومدفوعات مقسمة.",
    features: ["بائعون", "عمولات", "تسويات"],
    route: "/kits/marketplace",
  },
  {
    type: "CRM",
    slug: "crm",
    nameAr: "CRM خفيف",
    nameEn: "CRM Kit",
    descriptionAr: "عملاء محتملون، صفقات، ومتابعات.",
    features: ["Leads", "Pipeline", "ملاحظات"],
    route: "/kits/crm",
  },
];

export function getKitBySlug(slug: string) {
  return kitCatalog.find((kit) => kit.slug === slug);
}
