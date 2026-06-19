import { KitsGrid } from "@/components/dashboard/kits-grid";
import { getKitsOverview } from "@/lib/actions/kits.actions";
import { requireUser } from "@/lib/auth/session";

export default async function KitsPage() {
  await requireUser();
  const overview = await getKitsOverview();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        حزم جاهزة لأنواع مشاريع مختلفة — فعّل ما يناسب منتجك.
      </p>
      <KitsGrid catalog={overview.catalog} enabledTypes={overview.enabledTypes} />
    </div>
  );
}
