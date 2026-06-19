import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/actions/dashboard.actions";
import { hasAnyAdminAccess } from "@/lib/permissions";

export default async function DashboardPage() {
  const user = await requireUser();
  const stats = await getDashboardStats();
  const canAccessAdmin = await hasAnyAdminAccess(user.id);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>إجمالي المستخدمين</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{stats.usersCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>الجلسات النشطة</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{stats.activeSessions}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>حركات النظام</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{stats.auditCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>دورك الحالي</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {user.roles.map((role) => (
              <Badge key={role}>{role}</Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      {canAccessAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle>اختصارات الإدارة</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/admin/users">إدارة المستخدمين</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/audit-logs">سجل الحركات</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>آخر الحركات</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <THead>
              <TR>
                <TH>العملية</TH>
                <TH>المستخدم</TH>
                <TH>التاريخ</TH>
              </TR>
            </THead>
            <TBody>
              {stats.recentLogs.map((log) => (
                <TR key={log.id}>
                  <TD>{log.action}</TD>
                  <TD>{log.user?.name ?? "النظام"}</TD>
                  <TD>{new Date(log.createdAt).toLocaleString("ar-SA")}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
