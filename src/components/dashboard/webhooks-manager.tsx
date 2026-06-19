"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createWebhookEndpoint, deleteWebhookEndpoint, testWebhookEndpoint } from "@/lib/actions/webhooks.actions";

type Endpoint = {
  id: string;
  url: string;
  events: string[];
  secret: string;
  deliveries: Array<{ id: string; event: string; success: boolean; statusCode: number | null }>;
};

export function WebhooksManager({ endpoints }: { endpoints: Endpoint[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function onCreate() {
    setLoading(true);
    try {
      await createWebhookEndpoint({ url, events: ["member.invited", "subscription.updated"] });
      toast.success("تم إنشاء Webhook");
      setUrl("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "فشل الإنشاء");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div>
          <Label htmlFor="webhook-url">Endpoint URL</Label>
          <Input id="webhook-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/webhook" />
        </div>
        <div className="flex items-end">
          <Button onClick={onCreate} loading={loading}>إضافة</Button>
        </div>
      </div>

      {endpoints.map((endpoint) => (
        <div key={endpoint.id} className="rounded-lg border p-4 text-sm space-y-2">
          <p className="font-medium">{endpoint.url}</p>
          <p className="text-muted-foreground">Events: {endpoint.events.join(", ")}</p>
          <p className="text-muted-foreground break-all">Secret: {endpoint.secret}</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={async () => {
              await testWebhookEndpoint(endpoint.id);
              toast.success("تم إرسال حدث تجريبي");
              router.refresh();
            }}>اختبار</Button>
            <Button size="sm" variant="destructive" onClick={async () => {
              await deleteWebhookEndpoint(endpoint.id);
              toast.success("تم الحذف");
              router.refresh();
            }}>حذف</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
