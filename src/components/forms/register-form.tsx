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
import { signUp } from "@/lib/auth/client";
import {
  registerSchema,
  type RegisterInput,
} from "@/lib/validations/auth.schema";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setError(null);

    const result = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (result.error) {
      setError(result.error.message ?? "فشل إنشاء الحساب");
      return;
    }

    toast.success("تم إنشاء الحساب بنجاح");
    router.push("/onboarding");
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h1 className="text-2xl font-semibold">إنشاء حساب</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          ابدأ باستخدام المنصة خلال دقائق
        </p>
      </div>

      {error ? <Alert variant="destructive">{error}</Alert> : null}

      <div>
        <Label htmlFor="name">الاسم</Label>
        <Input id="name" autoComplete="name" {...form.register("name")} />
      </div>

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
      </div>

      <div>
        <Label htmlFor="password">كلمة المرور</Label>
        <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
      </div>

      <div>
        <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          {...form.register("confirmPassword")}
        />
      </div>

      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        إنشاء حساب
      </Button>

      <Link href="/login" className="block text-sm text-muted-foreground hover:text-foreground">
        لديك حساب؟ سجّل الدخول
      </Link>
    </form>
  );
}
