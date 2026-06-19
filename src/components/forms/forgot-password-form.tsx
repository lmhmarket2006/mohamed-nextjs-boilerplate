"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/auth/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth.schema";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setError(null);

    const result = await requestPasswordReset({
      email: values.email,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (result.error) {
      setError(result.error.message ?? "تعذر إرسال رابط الاستعادة");
      return;
    }

    setSuccess(true);
    toast.success("تم إرسال رابط الاستعادة إن وُجد الحساب");
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h1 className="text-2xl font-semibold">استعادة كلمة المرور</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          سنرسل رابط إعادة التعيين إلى بريدك
        </p>
      </div>

      {error ? <Alert variant="destructive">{error}</Alert> : null}
      {success ? (
        <Alert variant="success">تحقق من بريدك الإلكتروني لمتابعة الاستعادة.</Alert>
      ) : null}

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" type="email" {...form.register("email")} />
      </div>

      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        إرسال الرابط
      </Button>

      <Link href="/login" className="block text-sm text-muted-foreground hover:text-foreground">
        العودة لتسجيل الدخول
      </Link>
    </form>
  );
}
