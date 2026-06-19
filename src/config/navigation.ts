export type NavItem = {
  title: string;
  href: string;
  description?: string;
};

export const marketingNav: NavItem[] = [
  { title: "الرئيسية", href: "/" },
  { title: "تسجيل الدخول", href: "/login" },
  { title: "إنشاء حساب", href: "/register" },
];

export const dashboardNav: NavItem[] = [
  { title: "لوحة التحكم", href: "/dashboard" },
  { title: "مساحات العمل", href: "/organizations" },
  { title: "الفوترة", href: "/billing" },
  { title: "الملف الشخصي", href: "/profile" },
  { title: "الإعدادات", href: "/settings" },
];

export const adminNav: NavItem[] = [
  { title: "المستخدمون", href: "/admin/users" },
  { title: "الأدوار", href: "/admin/roles" },
  { title: "الصلاحيات", href: "/admin/permissions" },
  { title: "سجل الحركات", href: "/admin/audit-logs" },
  { title: "إعدادات النظام", href: "/admin/settings" },
];
