import { z } from "zod";
import { emailSchema, nameSchema } from "./common.schema";

export const userFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  roleIds: z.array(z.string()).min(1, "اختر دورًا واحدًا على الأقل"),
});

export type UserFormInput = z.infer<typeof userFormSchema>;
