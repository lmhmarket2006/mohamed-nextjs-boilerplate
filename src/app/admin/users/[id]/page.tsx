import { PagePlaceholder } from "@/components/shared/page-placeholder";

type UserDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserDetailsPage({ params }: UserDetailsPageProps) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title={`المستخدم #${id}`}
      description="سيتم إضافة تفاصيل المستخدم وتحريره في حزمة الإدارة."
    />
  );
}
