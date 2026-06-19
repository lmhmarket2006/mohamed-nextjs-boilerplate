import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/forms/onboarding-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/database/prisma";

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.onboardingCompleted) {
    redirect("/dashboard");
  }

  const membership = await prisma.organizationMember.findFirst({
    where: { userId: user.id, role: "OWNER" },
    include: { organization: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>إعداد الحساب</CardTitle>
        </CardHeader>
        <CardContent>
          <OnboardingForm defaultOrgName={membership?.organization.name ?? "مساحة العمل"} />
        </CardContent>
      </Card>
    </div>
  );
}
