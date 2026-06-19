import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { getAuditLogs } from "@/lib/actions/roles.actions";

export default async function AuditLogsPage() {
  const logs = await getAuditLogs();

  return (
    <Card>
      <CardHeader>
        <CardTitle>سجل الحركات</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <THead>
            <TR>
              <TH>العملية</TH>
              <TH>المورد</TH>
              <TH>المستخدم</TH>
              <TH>IP</TH>
              <TH>التاريخ</TH>
            </TR>
          </THead>
          <TBody>
            {logs.map((log) => (
              <TR key={log.id}>
                <TD>{log.action}</TD>
                <TD>{log.resource}</TD>
                <TD>{log.user?.email ?? "النظام"}</TD>
                <TD>{log.ipAddress ?? "-"}</TD>
                <TD>{new Date(log.createdAt).toLocaleString("ar-SA")}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </CardContent>
    </Card>
  );
}
