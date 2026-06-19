"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateSystemSettings } from "@/lib/actions/dashboard.actions";
import {
  settingsFormSchema,
  type SettingsFormInput,
} from "@/lib/validations/settings.schema";

export function SystemSettingsForm({
  initialValues,
}: {
  initialValues: SettingsFormInput;
}) {
  const [error, setError] = useState<string | null>(null);
  const form = useForm<SettingsFormInput>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: initialValues,
  });

  async function onSubmit(values: SettingsFormInput) {
    setError(null);

    try {
      await updateSystemSettings(values);
      toast.success("تم حفظ إعدادات النظام");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "تعذر حفظ الإعدادات",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات النظام</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          {error ? <Alert variant="destructive">{error}</Alert> : null}

          <div>
            <Label htmlFor="appName">اسم التطبيق</Label>
            <Input id="appName" {...form.register("appName")} />
          </div>

          <div>
            <Label htmlFor="supportEmail">بريد الدعم</Label>
            <Input id="supportEmail" type="email" {...form.register("supportEmail")} />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register("maintenanceMode")} />
            تفعيل وضع الصيانة
          </label>

          <Button type="submit" loading={form.formState.isSubmitting}>
            حفظ الإعدادات
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
