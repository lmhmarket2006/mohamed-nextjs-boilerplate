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
import { completeOnboarding } from "@/lib/actions/members.actions";

const schema = z.object({
  organizationName: z.string().min(2, "اسم قصير جدًا").max(80),
  inviteEmail: z.string().email("بريد غير صالح").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export function OnboardingForm({ defaultOrgName }: { defaultOrgName: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      organizationName: defaultOrgName,
      inviteEmail: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setError(null);

    try {
      await completeOnboarding(values);
      toast.success("تم إعداد مساحة العمل");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل إكمال الإعداد");
    }
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h1 className="text-2xl font-semibold">مرحبًا بك 👋</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          أكمل إعداد مساحة العمل في خطوتين
        </p>
      </div>

      {error ? <Alert variant="destructive">{error}</Alert> : null}

      <div>
        <Label htmlFor="organizationName">اسم مساحة العمل</Label>
        <Input id="organizationName" {...form.register("organizationName")} />
      </div>

      <div>
        <Label htmlFor="inviteEmail">دعوة زميل (اختياري)</Label>
        <Input
          id="inviteEmail"
          type="email"
          placeholder="colleague@company.com"
          {...form.register("inviteEmail")}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          متاح في الخطط المدفوعة. يمكنك تخطيه الآن.
        </p>
      </div>

      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        ابدأ استخدام المنصة
      </Button>
    </form>
  );
}
