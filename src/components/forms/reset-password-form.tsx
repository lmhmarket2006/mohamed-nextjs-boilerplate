"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/auth/client";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth.schema";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [error, setError] = useState<string | null>(null);
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
      token,
    },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setError(null);

    const result = await resetPassword({
      newPassword: values.password,
      token: values.token,
    });

    if (result.error) {
      setError(result.error.message ?? "تعذر إعادة تعيين كلمة المرور");
      return;
    }

    toast.success("تم تحديث كلمة المرور");
    router.push("/login");
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h1 className="text-2xl font-semibold">إعادة تعيين كلمة المرور</h1>
        <p className="mt-1 text-sm text-muted-foreground">اختر كلمة مرور جديدة</p>
      </div>

      {error ? <Alert variant="destructive">{error}</Alert> : null}

      <input type="hidden" {...form.register("token")} />

      <div>
        <Label htmlFor="password">كلمة المرور الجديدة</Label>
        <Input id="password" type="password" {...form.register("password")} />
      </div>

      <div>
        <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
        <Input
          id="confirmPassword"
          type="password"
          {...form.register("confirmPassword")}
        />
      </div>

      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        حفظ كلمة المرور
      </Button>

      <Link href="/login" className="block text-sm text-muted-foreground hover:text-foreground">
        العودة لتسجيل الدخول
      </Link>
    </form>
  );
}
