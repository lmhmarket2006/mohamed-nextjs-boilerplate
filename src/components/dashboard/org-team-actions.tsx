"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  removeOrganizationMember,
  updateOrganizationMemberRole,
} from "@/lib/actions/members.actions";

type Props = {
  memberId: string;
  role: string;
};

export function OrgTeamActions({ memberId, role }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleRemove() {
    setLoading(true);
    try {
      await removeOrganizationMember(memberId);
      toast.success("تمت إزالة العضو");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر الإزالة");
    } finally {
      setLoading(false);
    }
  }

  async function handlePromote() {
    setLoading(true);
    try {
      await updateOrganizationMemberRole({
        memberId,
        role: role === "ADMIN" ? "MEMBER" : "ADMIN",
      });
      toast.success("تم تحديث الدور");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر التحديث");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={handlePromote} loading={loading}>
        {role === "ADMIN" ? "تخفيض" : "ترقية"}
      </Button>
      <Button size="sm" variant="destructive" onClick={handleRemove} loading={loading}>
        إزالة
      </Button>
    </div>
  );
}
