"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acceptOrganizationInvitation } from "@/lib/actions/invitations.actions";

export function AcceptInviteButton({ token }: { token: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onAccept() {
    setLoading(true);

    try {
      await acceptOrganizationInvitation(token);
      toast.success("تم الانضمام للمساحة");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر قبول الدعوة");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={onAccept} loading={loading}>
      قبول الدعوة
    </Button>
  );
}
