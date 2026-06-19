"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { markNotificationRead } from "@/lib/actions/notifications.actions";

export function MarkNotificationReadButton({ id }: { id: string }) {
  const router = useRouter();

  return (
    <Button
      size="sm"
      type="button"
      onClick={async () => {
        await markNotificationRead(id);
        router.refresh();
      }}
    >
      تعليم كمقروء
    </Button>
  );
}
