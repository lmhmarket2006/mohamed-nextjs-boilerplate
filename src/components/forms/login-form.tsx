"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loginSchema,
  type LoginInput,
} from "@/lib/validations/auth.schema";
import { signIn } from "@/lib/auth/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    setError(null);

    const result = await signIn.email({
      email: values.email,
      password: values.password,
    });

    if (result.error) {
      setError(result.error.message ?? "فشل تسجيل الدخول");
      return;
    }

    toast.success("تم تسجيل الدخول بنجاح");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h1 className="text-2xl font-semibold">تسجيل الدخول</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          أدخل بيانات حسابك للمتابعة
        </p>
      </div>

      {error ? <Alert variant="destructive">{error}</Alert> : null}

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email ? (
          <p className="mt-1 text-xs text-destructive">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="password">كلمة المرور</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          {...form.register("password")}
        />
        {form.formState.errors.password ? (
          <p className="mt-1 text-xs text-destructive">
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        دخول
      </Button>

      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        <Link href="/forgot-password" className="hover:text-foreground">
          نسيت كلمة المرور؟
        </Link>
        <Link href="/register" className="hover:text-foreground">
          إنشاء حساب جديد
        </Link>
      </div>
    </form>
  );
}
