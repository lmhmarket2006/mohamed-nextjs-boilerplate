import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MarkNotificationReadButton } from "@/components/dashboard/mark-notification-read-button";
import { getNotifications, markAllNotificationsRead } from "@/lib/actions/notifications.actions";
import { requireUser } from "@/lib/auth/session";

export default async function NotificationsPage() {
  await requireUser();
  const notifications = await getNotifications();

  return (
    <div className="space-y-4">
      <form action={markAllNotificationsRead}>
        <Button type="submit" variant="outline">تعليم الكل كمقروء</Button>
      </form>
      {notifications.map((notification) => (
        <Card key={notification.id} className={notification.read ? "opacity-70" : undefined}>
          <CardHeader>
            <CardTitle className="text-base">{notification.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>{notification.body}</p>
            <p className="text-muted-foreground">
              {new Date(notification.createdAt).toLocaleString("ar-SA")}
            </p>
            {!notification.read ? (
              <MarkNotificationReadButton id={notification.id} />
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
