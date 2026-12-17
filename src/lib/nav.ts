import { CalendarCheck, Home, LayoutDashboard, Music, Search } from "lucide-react";

import type { NavItem } from "@/components/AppShell";

export const CLIENT_NAV: NavItem[] = [
  { to: "/client", label: "Beranda", icon: Home, exact: true },
  { to: "/client/cari", label: "Cari", icon: Search },
  { to: "/client/pesanan", label: "Pesanan", icon: CalendarCheck },
];

export const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/band", label: "Band", icon: Music },
  { to: "/admin/pesanan", label: "Pesanan", icon: CalendarCheck },
];
