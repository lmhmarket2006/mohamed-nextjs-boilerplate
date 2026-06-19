import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateOrganizationForm } from "@/components/forms/organization-form";
import { InviteMemberForm } from "@/components/forms/invite-member-form";
import { OrgTeamActions } from "@/components/dashboard/org-team-actions";
import { RevokeInviteButton } from "@/components/dashboard/revoke-invite-button";
import { getOrganizationsOverview } from "@/lib/actions/organizations.actions";
import { getOrganizationTeamOverview } from "@/lib/actions/invitations.actions";
import { requireUser } from "@/lib/auth/session";

export default async function OrganizationsPage() {
  await requireUser();
  const overview = await getOrganizationsOverview();
  const team = await getOrganizationTeamOverview();

  return (
    <div className="space-y-6">
      <CreateOrganizationForm />

      <Card>
        <CardHeader>
          <CardTitle>فريق المساحة النشطة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>الخطة: {team.plan}</span>
            <span>•</span>
            <span>
              الأعضاء: {team.members.length} / {team.limits.maxMembers}
            </span>
          </div>

          {team.canManage ? <InviteMemberForm /> : null}

          <div className="space-y-3">
            {team.members.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div>
                  <p className="font-medium">{member.user.name}</p>
                  <p className="text-sm text-muted-foreground">{member.user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{member.role}</Badge>
                  {team.canManage && member.role !== "OWNER" ? (
                    <OrgTeamActions memberId={member.id} role={member.role} />
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {team.invitations.length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">دعوات معلّقة</p>
              {team.invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed p-3 text-sm"
                >
                  <div>
                    <p>{invitation.email}</p>
                    <p className="text-muted-foreground">{invitation.role}</p>
                  </div>
                  {team.canManage ? (
                    <RevokeInviteButton invitationId={invitation.id} />
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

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
              <p>الخطة: {membership.organization.subscription?.plan ?? "FREE"}</p>
              <p>الأعضاء: {membership.organization._count.members}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
