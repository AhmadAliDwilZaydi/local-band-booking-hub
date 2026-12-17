import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarX } from "lucide-react";

import { Chip, EmptyState, PageHeader } from "@/components/AppShell";
import { OrderCard } from "@/components/OrderCard";
import { STATUS_LABEL } from "@/lib/format";
import { useAppState, useCurrentUser } from "@/lib/store";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

interface PesananSearch {
  status?: OrderStatus;
}

export const Route = createFileRoute("/client/pesanan")({
  validateSearch: (search: Record<string, unknown>): PesananSearch => {
    const status = ORDER_STATUSES.find((s) => s === search["status"]);
    return status ? { status } : {};
  },
  head: () => ({
    meta: [
      { title: "Riwayat Pesanan — GigConnect" },
      { name: "description", content: "Lihat status dan riwayat pesanan band Anda." },
      { property: "og:title", content: "Riwayat Pesanan — GigConnect" },
      { property: "og:description", content: "Lihat status dan riwayat pesanan band Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderHistory,
});

function OrderHistory() {
  const { orders } = useAppState();
  const user = useCurrentUser();
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();

  const mine = orders
    .filter((o) => o.clientId === user?.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = status ? mine.filter((o) => o.status === status) : mine;

  const pick = (next: OrderStatus | null) =>
    void navigate({ to: ".", search: next ? { status: next } : {}, replace: true });

  return (
    <div>
      <PageHeader eyebrow={`${mine.length} pesanan`} title="Riwayat pesanan" />

      <div
        className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1"
        role="group"
        aria-label="Filter status"
      >
        <Chip active={!status} onClick={() => pick(null)}>
          Semua
        </Chip>
        {ORDER_STATUSES.map((s) => (
          <Chip key={s} active={status === s} onClick={() => pick(s)}>
            {STATUS_LABEL[s]}
          </Chip>
        ))}
      </div>

      <div className="mt-4">
        {shown.length > 0 ? (
          <div className="grid gap-3 px-5">
            {shown.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarX}
            title={mine.length === 0 ? "Belum ada pesanan" : "Tidak ada pesanan"}
            description={
              mine.length === 0
                ? "Pesanan yang Anda buat akan muncul di sini."
                : "Tidak ada pesanan dengan status ini."
            }
            action={
              mine.length === 0 ? (
                <Link
                  to="/client/cari"
                  className="inline-flex h-11 items-center rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  Cari band
                </Link>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
