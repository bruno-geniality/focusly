"use client";

import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BrandMark } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { NavLinks } from "./nav-links";

export const SIDEBAR_COOKIE = "focusly_sidebar_collapsed";

/** Desktop sidebar (lg and up). Collapsed state is kept in a cookie so the
 *  server renders the right width and nothing jumps on load. */
export function Sidebar({ defaultCollapsed }: { defaultCollapsed: boolean }) {
  const t = useTranslations();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 lg:flex",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div className={cn("flex h-14 items-center px-4", collapsed && "justify-center px-0")}>
        <Link href="/dashboard" aria-label={t("brand.name")} className="rounded-md">
          <BrandMark label={collapsed ? undefined : t("brand.name")} />
        </Link>
      </div>
      <nav aria-label={t("nav.label")} className="flex-1 overflow-y-auto px-3 py-2">
        <NavLinks collapsed={collapsed} />
      </nav>
      <div className={cn("border-t p-3", collapsed && "flex justify-center")}>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          onClick={toggle}
          aria-expanded={!collapsed}
          className={cn(!collapsed && "w-full justify-start text-muted-foreground")}
          aria-label={collapsed ? t("nav.expand") : t("nav.collapse")}
        >
          {collapsed ? <PanelLeftOpenIcon aria-hidden /> : <PanelLeftCloseIcon aria-hidden />}
          {collapsed ? null : t("nav.collapse")}
        </Button>
      </div>
    </aside>
  );
}
