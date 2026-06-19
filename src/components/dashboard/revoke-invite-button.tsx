"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { revokeOrganizationInvitation } from "@/lib/actions/invitations.actions";

export function RevokeInviteButton({ invitationId }: { invitationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onRevoke() {
    setLoading(true);
    try {
      await revokeOrganizationInvitation(invitationId);
      toast.success("تم إلغاء الدعوة");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر الإلغاء");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={onRevoke} loading={loading}>
      إلغاء
    </Button>
  );
}
