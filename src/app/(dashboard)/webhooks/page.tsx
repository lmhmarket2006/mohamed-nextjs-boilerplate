import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WebhooksManager } from "@/components/dashboard/webhooks-manager";
import { getWebhooksOverview } from "@/lib/actions/webhooks.actions";
import { requireUser } from "@/lib/auth/session";

export default async function WebhooksPage() {
  await requireUser();
  const { endpoints } = await getWebhooksOverview();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Webhooks</CardTitle>
      </CardHeader>
      <CardContent>
        <WebhooksManager endpoints={endpoints} />
      </CardContent>
    </Card>
  );
}
