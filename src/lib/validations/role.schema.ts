import { z } from "zod";
import { defaultRoles } from "@/config/permissions";

export const roleFormSchema = z.object({
  name: z.enum(defaultRoles),
  label: z.string().min(2, "الاسم المعروض قصير جدًا"),
  description: z.string().max(255).optional(),
  permissionIds: z.array(z.string()),
});

export type RoleFormInput = z.infer<typeof roleFormSchema>;
