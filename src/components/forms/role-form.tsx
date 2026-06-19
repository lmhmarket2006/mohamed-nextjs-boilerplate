"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createRole, updateRole } from "@/lib/actions/roles.actions";
import { defaultRoles } from "@/config/permissions";
import { roleFormSchema, type RoleFormInput } from "@/lib/validations/role.schema";

type RoleFormProps = {
  roleId?: string;
  initialValues?: RoleFormInput;
  permissions: Array<{ id: string; key: string }>;
  submitLabel: string;
  readOnlyName?: boolean;
};

export function RoleForm({
  roleId,
  initialValues,
  permissions,
  submitLabel,
  readOnlyName = false,
}: RoleFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<RoleFormInput>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: initialValues ?? {
      name: "USER",
      label: "",
      description: "",
      permissionIds: [],
    },
  });

  async function onSubmit(values: RoleFormInput) {
    setError(null);

    try {
      if (roleId) {
        await updateRole(roleId, values);
        toast.success("تم تحديث الدور");
      } else {
        await createRole(values);
        toast.success("تم إنشاء الدور");
      }

      router.push("/admin/roles");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "حدث خطأ أثناء حفظ الدور",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{roleId ? "تعديل دور" : "دور جديد"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          {error ? <Alert variant="destructive">{error}</Alert> : null}

          <div>
            <Label htmlFor="name">رمز الدور</Label>
            <select
              id="name"
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              disabled={readOnlyName}
              {...form.register("name")}
            >
              {defaultRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="label">الاسم المعروض</Label>
            <Input id="label" {...form.register("label")} />
          </div>

          <div>
            <Label htmlFor="description">الوصف</Label>
            <Textarea id="description" {...form.register("description")} />
          </div>

          <div>
            <Label>الصلاحيات</Label>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {permissions.map((permission) => (
                <label key={permission.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.watch("permissionIds").includes(permission.id)}
                    onChange={(event) => {
                      const current = form.getValues("permissionIds");
                      form.setValue(
                        "permissionIds",
                        event.target.checked
                          ? [...current, permission.id]
                          : current.filter((id) => id !== permission.id),
                      );
                    }}
                  />
                  {permission.key}
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" loading={form.formState.isSubmitting}>
            {submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
