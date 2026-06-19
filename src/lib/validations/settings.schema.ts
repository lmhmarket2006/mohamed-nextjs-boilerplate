import { z } from "zod";

export const settingsFormSchema = z.object({
  appName: z.string().min(2),
  supportEmail: z.email(),
  maintenanceMode: z.boolean(),
});

export type SettingsFormInput = z.infer<typeof settingsFormSchema>;
