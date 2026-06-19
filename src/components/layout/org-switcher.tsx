"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { switchOrganization } from "@/lib/actions/organizations.actions";

type OrganizationOption = {
  id: string;
  name: string;
  plan: string;
  active: boolean;
};

export function OrgSwitcher({ organizations }: { organizations: OrganizationOption[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (organizations.length <= 1) {
    const org = organizations[0];
    if (!org) {
      return null;
    }

    return (
      <div className="rounded-xl border border-border px-3 py-2 text-xs text-muted-foreground">
        {org.name}
      </div>
    );
  }

  return (
    <select
      className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
      disabled={pending}
      value={organizations.find((org) => org.active)?.id ?? organizations[0]?.id}
      onChange={(event) => {
        startTransition(async () => {
          try {
            await switchOrganization(event.target.value);
            toast.success("تم تبديل مساحة العمل");
            router.refresh();
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "تعذر التبديل");
          }
        });
      }}
    >
      {organizations.map((org) => (
        <option key={org.id} value={org.id}>
          {org.name} ({org.plan})
        </option>
      ))}
    </select>
  );
}
