import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AiChatPanel } from "@/components/dashboard/ai-chat-panel";
import { requireUser } from "@/lib/auth/session";

export default async function AiPage() {
  await requireUser();

  return (
    <Card>
      <CardHeader>
        <CardTitle>المساعد الذكي</CardTitle>
      </CardHeader>
      <CardContent>
        <AiChatPanel />
      </CardContent>
    </Card>
  );
}
