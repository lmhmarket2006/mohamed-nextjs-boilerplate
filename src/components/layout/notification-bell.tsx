import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotificationBell({ count }: { count: number }) {
  return (
    <Button asChild variant="outline" size="icon" className="relative">
      <Link href="/notifications" aria-label="Notifications">
        <Bell className="h-4 w-4" />
        {count > 0 ? (
          <span className="absolute -left-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] text-white">
            {count > 9 ? "9+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
