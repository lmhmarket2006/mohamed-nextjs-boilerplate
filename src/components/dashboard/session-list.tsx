"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { revokeUserSession } from "@/lib/actions/members.actions";

type SessionItem = {
  id: string;
  createdAt: Date;
  expiresAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
  token: string;
};

export function SessionList({
  sessions,
  currentToken,
}: {
  sessions: SessionItem[];
  currentToken?: string;
}) {
  const router = useRouter();

  async function revoke(sessionId: string) {
    await revokeUserSession(sessionId);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => (
        <div
          key={session.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"
        >
          <div>
            <p className="font-medium">
              {session.userAgent ?? "جهاز غير معروف"}
              {session.token === currentToken ? " (الجلسة الحالية)" : ""}
            </p>
            <p className="text-muted-foreground">
              IP: {session.ipAddress ?? "—"} ·{" "}
              {new Date(session.createdAt).toLocaleString("ar-SA")}
            </p>
          </div>
          {session.token !== currentToken ? (
            <Button size="sm" variant="outline" onClick={() => revoke(session.id)}>
              إنهاء
            </Button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
