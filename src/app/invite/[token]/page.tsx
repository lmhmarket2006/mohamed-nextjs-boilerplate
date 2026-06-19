import Link from "next/link";
import { redirect } from "next/navigation";
import { AcceptInviteButton } from "@/components/forms/accept-invite-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getInvitationByToken } from "@/lib/actions/invitations.actions";
import { getCurrentUser } from "@/lib/auth/session";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invitation = await getInvitationByToken(token);
  const user = await getCurrentUser();

  if (!invitation) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-4 py-16">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>دعوة غير صالحة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>انتهت صلاحية الدعوة أو تم استخدامها مسبقًا.</p>
            <Button asChild>
              <Link href="/login">العودة لتسجيل الدخول</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    redirect(`/login?next=/invite/${token}`);
  }

  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-4 py-16">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>بريد غير مطابق</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              هذه الدعوة لـ <strong>{invitation.email}</strong> بينما أنت مسجّل
              كـ <strong>{user.email}</strong>.
            </p>
            <Button asChild variant="outline">
              <Link href="/login">تسجيل الدخول بحساب آخر</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>دعوة للانضمام</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            دعاك <strong>{invitation.invitedBy.name}</strong> للانضمام إلى{" "}
            <strong>{invitation.organization.name}</strong> كـ{" "}
            <strong>{invitation.role}</strong>.
          </p>
          <AcceptInviteButton token={token} />
        </CardContent>
      </Card>
    </div>
  );
}
