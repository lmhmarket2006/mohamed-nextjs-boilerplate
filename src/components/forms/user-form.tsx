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
import { createUser, updateUserRoles } from "@/lib/actions/users.actions";
import { userFormSchema, type UserFormInput } from "@/lib/validations/user.schema";

type UserFormProps = {
  userId?: string;
  initialValues?: UserFormInput;
  roles: Array<{ id: string; label: string }>;
  submitLabel: string;
};

export function UserForm({
  userId,
  initialValues,
  roles,
  submitLabel,
}: UserFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<UserFormInput & { password?: string }>({
    resolver: zodResolver(userFormSchema),
    defaultValues: initialValues ?? {
      name: "",
      email: "",
      roleIds: [],
    },
  });

  async function onSubmit(values: UserFormInput) {
    setError(null);

    try {
      if (userId) {
        await updateUserRoles(userId, values);
        toast.success("تم تحديث المستخدم");
      } else {
        await createUser(values);
        toast.success("تم إنشاء المستخدم");
      }

      router.push("/admin/users");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "حدث خطأ أثناء حفظ المستخدم",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{userId ? "تعديل مستخدم" : "مستخدم جديد"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          {error ? <Alert variant="destructive">{error}</Alert> : null}

          <div>
            <Label htmlFor="name">الاسم</Label>
            <Input id="name" {...form.register("name")} />
          </div>

          <div>
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" {...form.register("email")} />
          </div>

          <div>
            <Label>الأدوار</Label>
            <div className="mt-2 space-y-2">
              {roles.map((role) => (
                <label key={role.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    value={role.id}
                    checked={form.watch("roleIds").includes(role.id)}
                    onChange={(event) => {
                      const current = form.getValues("roleIds");
                      form.setValue(
                        "roleIds",
                        event.target.checked
                          ? [...current, role.id]
                          : current.filter((id) => id !== role.id),
                      );
                    }}
                  />
                  {role.label}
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
