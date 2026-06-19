import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateOrganizationForm } from "@/components/forms/organization-form";
import { getOrganizationsOverview } from "@/lib/actions/organizations.actions";
import { requireUser } from "@/lib/auth/session";

export default async function OrganizationsPage() {
  await requireUser();
  const overview = await getOrganizationsOverview();

  return (
    <div className="space-y-6">
      <CreateOrganizationForm />

      <div className="grid gap-4 md:grid-cols-2">
        {overview.memberships.map((membership) => (
          <Card
            key={membership.organizationId}
            className={
              membership.organizationId === overview.activeOrganizationId
                ? "border-primary"
                : undefined
            }
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{membership.organization.name}</CardTitle>
                {membership.organizationId === overview.activeOrganizationId ? (
                  <Badge>نشطة</Badge>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>المعرّف: {membership.organization.slug}</p>
              <p>دورك: {membership.role}</p>
              <p>
                الخطة: {membership.organization.subscription?.plan ?? "FREE"}
              </p>
              <p>الأعضاء: {membership.organization._count.members}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
