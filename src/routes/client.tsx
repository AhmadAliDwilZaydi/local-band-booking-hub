import { Outlet, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { CLIENT_NAV } from "@/lib/nav";

export const Route = createFileRoute("/client")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: ClientLayout,
});

function ClientLayout() {
  return (
    <AppShell role="client" nav={CLIENT_NAV}>
      <Outlet />
    </AppShell>
  );
}
