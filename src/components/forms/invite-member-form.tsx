"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inviteOrganizationMember } from "@/lib/actions/invitations.actions";

const schema = z.object({
  email: z.string().email("بريد غير صالح"),
  role: z.enum(["ADMIN", "MEMBER"]),
});

type FormValues = z.infer<typeof schema>;

export function InviteMemberForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: "MEMBER" },
  });

  async function onSubmit(values: FormValues) {
    setError(null);

    try {
      await inviteOrganizationMember(values);
      toast.success("تم إرسال الدعوة");
      form.reset({ email: "", role: "MEMBER" });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر إرسال الدعوة");
    }
  }

  return (
    <form className="grid gap-3 md:grid-cols-[1fr_auto_auto]" onSubmit={form.handleSubmit(onSubmit)}>
      {error ? (
        <div className="md:col-span-3">
          <Alert variant="destructive">{error}</Alert>
        </div>
      ) : null}
      <div>
        <Label htmlFor="invite-email">بريد العضو</Label>
        <Input id="invite-email" type="email" {...form.register("email")} />
      </div>
      <div>
        <Label htmlFor="invite-role">الدور</Label>
        <select
          id="invite-role"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          {...form.register("role")}
        >
          <option value="MEMBER">عضو</option>
          <option value="ADMIN">مدير</option>
        </select>
      </div>
      <div className="flex items-end">
        <Button type="submit" loading={form.formState.isSubmitting}>
          إرسال دعوة
        </Button>
      </div>
    </form>
  );
}
