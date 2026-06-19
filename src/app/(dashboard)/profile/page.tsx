import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";

export default async function ProfilePage() {
  const user = await requireUser();

  return (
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
  );
}
