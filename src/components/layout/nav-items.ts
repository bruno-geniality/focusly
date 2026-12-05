import {
  BarChart3Icon,
  InboxIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  SettingsIcon,
  TimerIcon,
} from "lucide-react";

export const navItems = [
  { href: "/dashboard", key: "overview", icon: LayoutDashboardIcon },
  { href: "/inbox", key: "inbox", icon: InboxIcon },
  { href: "/tasks", key: "tasks", icon: ListChecksIcon },
  { href: "/focus", key: "focus", icon: TimerIcon },
  { href: "/insights", key: "insights", icon: BarChart3Icon },
  { href: "/settings", key: "settings", icon: SettingsIcon },
] as const;

export type NavKey = (typeof navItems)[number]["key"];
