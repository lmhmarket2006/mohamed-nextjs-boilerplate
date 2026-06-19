"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOrganization } from "@/lib/actions/organizations.actions";

const schema = z.object({
  name: z.string().min(2, "اسم المساحة قصير").max(80),
});

type FormValues = z.infer<typeof schema>;

export function CreateOrganizationForm() {
  const router = useRouter();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      await createOrganization(values);
      toast.success("تم إنشاء مساحة العمل");
      form.reset();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر الإنشاء");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء مساحة عمل</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-3 sm:flex-row" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex-1">
            <Label htmlFor="org-name">اسم المساحة</Label>
            <Input id="org-name" placeholder="مثال: فريق التسويق" {...form.register("name")} />
          </div>
          <Button type="submit" className="self-end" loading={form.formState.isSubmitting}>
            إنشاء
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
