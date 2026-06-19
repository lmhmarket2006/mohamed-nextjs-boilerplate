import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPlatformAnalytics, getSignupTrend } from "@/lib/actions/analytics.actions";
import { requireAdmin } from "@/lib/auth/session";

export default async function AdminAnalyticsPage() {
  await requireAdmin();
  const [analytics, trend] = await Promise.all([
    getPlatformAnalytics(),
    getSignupTrend(),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card><CardHeader><CardTitle>المستخدمون</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{analytics.totalUsers}</CardContent></Card>
        <Card><CardHeader><CardTitle>تسجيلات 30 يوم</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{analytics.newUsers30d}</CardContent></Card>
        <Card><CardHeader><CardTitle>المساحات</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{analytics.totalOrganizations}</CardContent></Card>
        <Card><CardHeader><CardTitle>MRR تقديري</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{analytics.mrrEstimate} ر.س</CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>التسجيلات — آخر 7 أيام</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {trend.map((day) => (
            <div key={day.date} className="flex justify-between border-b py-2">
              <span>{day.date}</span>
              <span>{day.count}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
