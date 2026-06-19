import { RoleForm } from "@/components/forms/role-form";
import { getPermissions } from "@/lib/actions/roles.actions";

export default async function NewRolePage() {
  const permissions = await getPermissions();

  return (
    <RoleForm
      permissions={permissions}
      submitLabel="إنشاء الدور"
    />
  );
}
