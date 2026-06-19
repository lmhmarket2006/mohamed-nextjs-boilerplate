import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";

export async function SettingsForm() {
  const user = await requireUser();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>إعدادات الحساب</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>يمكنك تحديث بياناتك الأساسية من صفحة الملف الشخصي.</p>
          <Button asChild variant="outline">
            <Link href="/profile">فتح الملف الشخصي</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الأمان</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>البريد الحالي: {user.email}</p>
          <Button asChild variant="outline">
            <Link href="/forgot-password">تغيير كلمة المرور</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
