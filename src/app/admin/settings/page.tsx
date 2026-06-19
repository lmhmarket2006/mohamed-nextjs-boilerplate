import { SystemSettingsForm } from "@/components/forms/system-settings-form";
import { getSystemSettings } from "@/lib/actions/dashboard.actions";
import { requirePermission } from "@/lib/auth/session";

export default async function AdminSettingsPage() {
  await requirePermission("settings.edit");
  const settings = await getSystemSettings();

  return <SystemSettingsForm initialValues={settings} />;
}
