import { UserForm } from "@/components/forms/user-form";
import { getRoles } from "@/lib/actions/roles.actions";

export default async function NewUserPage() {
  const roles = await getRoles();

  return (
    <UserForm
      roles={roles.map((role) => ({ id: role.id, label: role.label }))}
      submitLabel="إنشاء المستخدم"
    />
  );
}
