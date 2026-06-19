"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteMyAccount, requestDataExport } from "@/lib/actions/gdpr.actions";

export function GdprPanel() {
  const router = useRouter();

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        onClick={async () => {
          const result = await requestDataExport();
          toast.success("تم تجهيز التصدير");
          window.open(result.fileUrl ?? "", "_blank");
        }}
      >
        تصدير بياناتي (GDPR)
      </Button>
      <Button
        variant="destructive"
        onClick={async () => {
          await deleteMyAccount();
          toast.success("تم حذف الحساب");
          router.push("/");
        }}
      >
        حذف حسابي
      </Button>
    </div>
  );
}
