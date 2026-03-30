"use client";

import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { Bell } from "lucide-react";

const pageTitles: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Dashboard",
    description: "Overview of your inventory at a glance",
  },
  "/items": {
    title: "Items",
    description: "Manage your products and stock levels",
  },
  "/movements": {
    title: "Stock Movements",
    description: "Track every IN, OUT, and ADJUST transaction",
  },
};

export function Navbar() {
  const pathname = usePathname();

  const isItemDetail =
    pathname.startsWith("/items/") && pathname !== "/items/";

  const meta = isItemDetail
    ? { title: "Item Detail", description: "View item info and movement history" }
    : pageTitles[pathname] ?? { title: "IWMS", description: "" };

  return (
    <header className="fixed top-0 left-60 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-20">
      {/* Page title */}
      <div>
        <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-none">
          {meta.title}
        </h1>
        {meta.description && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-none">
            {meta.description}
          </p>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors relative">
          <Bell size={18} />
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}