import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
      <h3 className="text-lg font-semibold text-destructive">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <Button asChild variant="outline" className="mt-4">
        <Link href="/">العودة للرئيسية</Link>
      </Button>
    </div>
  );
}

export function ForbiddenState() {
  return (
    <ErrorState
      title="غير مصرح"
      description="لا تملك الصلاحية للوصول إلى هذه الصفحة."
    />
  );
}

export function UnauthorizedState() {
  return (
    <ErrorState
      title="يلزم تسجيل الدخول"
      description="سجّل الدخول للمتابعة إلى هذه الصفحة."
    />
  );
}

export function MaintenanceState() {
  return (
    <ErrorState
      title="النظام تحت الصيانة"
      description="نعود قريبًا. شكرًا لصبرك."
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-muted-foreground">جاري التحميل...</p>
    </div>
  );
}
