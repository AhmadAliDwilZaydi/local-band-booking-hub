import { Outlet, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { ADMIN_NAV } from "@/lib/nav";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AppShell role="admin" nav={ADMIN_NAV}>
      <Outlet />
    </AppShell>
  );
}
