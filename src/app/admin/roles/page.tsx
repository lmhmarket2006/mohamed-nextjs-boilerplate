import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRoles } from "@/lib/actions/roles.actions";

export default async function AdminRolesPage() {
  const roles = await getRoles();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>الأدوار</CardTitle>
        <Button asChild>
          <Link href="/admin/roles/new">دور جديد</Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {roles.map((role) => (
          <div
            key={role.id}
            className="flex flex-col gap-3 rounded-2xl border border-border p-4 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{role.label}</h3>
                <Badge variant="secondary">{role.name}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {role.description ?? "بدون وصف"}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {role._count.userRoles} مستخدم • {role.rolePermissions.length} صلاحية
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href={`/admin/roles/${role.id}`}>تعديل</Link>
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
