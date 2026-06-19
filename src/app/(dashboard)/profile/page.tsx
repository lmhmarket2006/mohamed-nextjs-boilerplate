import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SessionList } from "@/components/dashboard/session-list";
import { TwoFactorSettings } from "@/components/dashboard/two-factor-settings";
import { GdprPanel } from "@/components/dashboard/gdpr-panel";
import { requireUser } from "@/lib/auth/session";
import { getUserSessions } from "@/lib/actions/members.actions";

export default async function ProfilePage() {
  const user = await requireUser();
  const sessions = await getUserSessions();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>الملف الشخصي</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            <span className="text-muted-foreground">الاسم:</span> {user.name}
          </p>
          <p>
            <span className="text-muted-foreground">البريد:</span> {user.email}
          </p>
          <p>
            <span className="text-muted-foreground">الأدوار:</span>{" "}
            {user.roles.join("، ")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>المصادقة الثنائية (2FA)</CardTitle>
        </CardHeader>
        <CardContent>
          <TwoFactorSettings enabled={user.twoFactorEnabled} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الجلسات النشطة</CardTitle>
        </CardHeader>
        <CardContent>
          <SessionList
            sessions={sessions}
            currentToken={user.session.session.token}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الخصوصية (GDPR)</CardTitle>
        </CardHeader>
        <CardContent>
          <GdprPanel />
        </CardContent>
      </Card>
    </div>
  );
}
