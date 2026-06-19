import { NextResponse } from "next/server";
import prisma from "@/lib/database/prisma";
import { getSession } from "@/lib/auth/session";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      organizationMembers: { include: { organization: true } },
      userRoles: { include: { role: true } },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const exportData = {
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      locale: user.locale,
      createdAt: user.createdAt,
    },
    roles: user.userRoles.map((entry) => entry.role.name),
    organizations: user.organizationMembers.map((entry) => ({
      name: entry.organization.name,
      role: entry.role,
    })),
    exportedAt: new Date().toISOString(),
  };

  return NextResponse.json(exportData, {
    headers: {
      "Content-Disposition": `attachment; filename="gdpr-export-${user.id}.json"`,
    },
  });
}
