import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getKitBySlug } from "@/kits";
import { requireUser } from "@/lib/auth/session";

export default async function KitDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireUser();
  const { slug } = await params;
  const kit = getKitBySlug(slug);

  if (!kit) {
    notFound();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{kit.nameAr}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p>{kit.descriptionAr}</p>
        <ul className="list-disc pr-5">
          {kit.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        <p className="text-muted-foreground">
          هذه معاينة starter kit — أضف جداول Prisma وصفحات CRUD حسب مشروعك.
        </p>
        <Button asChild variant="outline">
          <Link href="/kits">العودة للحزم</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
