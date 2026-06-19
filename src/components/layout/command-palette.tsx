"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { dashboardNav } from "@/config/navigation";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const items = dashboardNav.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()),
  );

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-24">
      <div className="w-full max-w-lg rounded-xl border bg-background p-3 shadow-xl">
        <input
          autoFocus
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="بحث سريع (⌘K)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="mt-2 max-h-64 overflow-auto">
          {items.map((item) => (
            <button
              key={item.href}
              type="button"
              className="block w-full rounded-md px-3 py-2 text-right text-sm hover:bg-muted"
              onClick={() => {
                setOpen(false);
                router.push(item.href);
              }}
            >
              {item.title}
            </button>
          ))}
          {items.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">لا نتائج</p>
          ) : null}
        </div>
        <button
          type="button"
          className="mt-2 w-full text-center text-xs text-muted-foreground"
          onClick={() => setOpen(false)}
        >
          Esc للإغلاق
        </button>
      </div>
    </div>
  );
}
