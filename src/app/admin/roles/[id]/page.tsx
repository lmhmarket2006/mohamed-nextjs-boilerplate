import { PagePlaceholder } from "@/components/shared/page-placeholder";

type RoleDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RoleDetailsPage({ params }: RoleDetailsPageProps) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title={`الدور #${id}`}
      description="سيتم إضافة تفاصيل الدور وتحريره في حزمة الإدارة."
    />
  );
}
