"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { KitDefinition } from "@/kits";
import { toggleKit } from "@/lib/actions/kits.actions";
import type { KitType } from "@/generated/prisma/client";

export function KitsGrid({
  catalog,
  enabledTypes,
}: {
  catalog: KitDefinition[];
  enabledTypes: KitType[];
}) {
  const router = useRouter();
  const enabled = new Set(enabledTypes);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {catalog.map((kit) => (
        <Card key={kit.type}>
          <CardHeader>
            <CardTitle>{kit.nameAr}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">{kit.descriptionAr}</p>
            <ul className="list-disc pr-5">
              {kit.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={kit.route}>معاينة</Link>
              </Button>
              <Button
                size="sm"
                variant={enabled.has(kit.type) ? "secondary" : "default"}
                onClick={async () => {
                  await toggleKit(kit.type, !enabled.has(kit.type));
                  router.refresh();
                }}
              >
                {enabled.has(kit.type) ? "مفعّل" : "تفعيل"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
