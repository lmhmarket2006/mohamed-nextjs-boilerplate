import { notFound } from "next/navigation";
import { UserForm } from "@/components/forms/user-form";
import { getRoles } from "@/lib/actions/roles.actions";
import { getUserById } from "@/lib/actions/users.actions";

type UserDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserDetailsPage({ params }: UserDetailsPageProps) {
  const { id } = await params;
  const [user, roles] = await Promise.all([getUserById(id), getRoles()]);

  if (!user) {
    notFound();
  }

  return (
    <UserForm
      userId={user.id}
      initialValues={{
        name: user.name,
        email: user.email,
        roleIds: user.userRoles.map((entry) => entry.roleId),
      }}
      roles={roles.map((role) => ({ id: role.id, label: role.label }))}
      submitLabel="حفظ التغييرات"
    />
  );
}
