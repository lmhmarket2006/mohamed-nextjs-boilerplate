import { notFound } from "next/navigation";
import { RoleForm } from "@/components/forms/role-form";
import { getPermissions, getRoleById } from "@/lib/actions/roles.actions";

type RoleDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RoleDetailsPage({ params }: RoleDetailsPageProps) {
  const { id } = await params;
  const [role, permissions] = await Promise.all([getRoleById(id), getPermissions()]);

  if (!role) {
    notFound();
  }

  return (
    <RoleForm
      roleId={role.id}
      initialValues={{
        name: role.name as "SUPER_ADMIN",
        label: role.label,
        description: role.description ?? "",
        permissionIds: role.rolePermissions.map((entry) => entry.permissionId),
      }}
      permissions={permissions}
      submitLabel="حفظ التغييرات"
      readOnlyName={role.isSystem}
    />
  );
}
