import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { getUsers } from "@/lib/actions/users.actions";

export default async function AdminUsersPage() {
  const users = await getUsers();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>المستخدمون</CardTitle>
        <Button asChild>
          <Link href="/admin/users/new">مستخدم جديد</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <THead>
            <TR>
              <TH>الاسم</TH>
              <TH>البريد</TH>
              <TH>الأدوار</TH>
              <TH>إجراء</TH>
            </TR>
          </THead>
          <TBody>
            {users.map((user) => (
              <TR key={user.id}>
                <TD>{user.name}</TD>
                <TD>{user.email}</TD>
                <TD className="space-x-2 space-x-reverse">
                  {user.userRoles.map((entry) => (
                    <Badge key={entry.id}>{entry.role.label}</Badge>
                  ))}
                </TD>
                <TD>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/users/${user.id}`}>تعديل</Link>
                  </Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </CardContent>
    </Card>
  );
}
