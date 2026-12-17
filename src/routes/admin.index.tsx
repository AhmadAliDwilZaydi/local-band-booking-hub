import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Hourglass, Music, Wallet, type LucideIcon } from "lucide-react";

import { PageHeader } from "@/components/AppShell";
import { STATUS_BAR, StatusBadge } from "@/components/StatusBadge";
import { computeStats } from "@/lib/booking";
import { STATUS_LABEL, formatDate, formatRupiah, formatRupiahShort } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { ORDER_STATUSES } from "@/lib/types";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — GigConnect" },
      { name: "description", content: "Statistik band, pesanan, dan pendapatan GigConnect." },
      { property: "og:title", content: "Dashboard Admin — GigConnect" },
      {
        property: "og:description",
        content: "Statistik band, pesanan, dan pendapatan GigConnect.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function StatCard({
  icon: Icon,
  label,
  value,
  note,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        "rounded-3xl border p-4 " +
        (highlight
          ? "border-transparent bg-gradient-primary text-primary-foreground shadow-glow"
          : "border-border bg-card")
      }
    >
      <span
        className={
          "flex size-9 items-center justify-center rounded-xl " +
          (highlight ? "bg-primary-foreground/20" : "bg-accent text-primary-glow")
        }
      >
        <Icon className="size-[18px]" />
      </span>
      <p className={"mt-3 text-sm " + (highlight ? "opacity-90" : "text-muted-foreground")}>
        {label}
      </p>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className={"mt-0.5 text-xs " + (highlight ? "opacity-80" : "text-muted-foreground")}>
        {note}
      </p>
    </div>
  );
}

function Dashboard() {
  const { bands, orders } = useAppState();
  const stats = computeStats(bands, orders);
  const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const maxTop = Math.max(1, ...stats.topBands.map((b) => b.count));

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-stage" />
      <div className="relative">
        <PageHeader eyebrow="Admin GigConnect" title="Dashboard" />

        <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 px-5">
          <StatCard
            icon={Wallet}
            label="Pendapatan"
            value={formatRupiahShort(stats.revenue)}
            note="Dikonfirmasi + selesai"
            highlight
          />
          <StatCard
            icon={Hourglass}
            label="Menunggu"
            value={String(stats.byStatus.menunggu)}
            note="Perlu dikonfirmasi"
          />
          <StatCard
            icon={CalendarCheck}
            label="Total pesanan"
            value={String(stats.totalOrders)}
            note={`${stats.byStatus.selesai} selesai`}
          />
          <StatCard
            icon={Music}
            label="Total band"
            value={String(stats.totalBands)}
            note={`${stats.availableBands} tersedia`}
          />
        </section>

        <section
          aria-labelledby="status-title"
          className="mx-5 mt-5 rounded-3xl border border-border bg-card p-4"
        >
          <h2 id="status-title" className="text-lg font-semibold">
            Status pesanan
          </h2>
          <ul className="mt-4 space-y-3.5">
            {ORDER_STATUSES.map((s) => {
              const count = stats.byStatus[s];
              const pct = stats.totalOrders ? Math.round((count / stats.totalOrders) * 100) : 0;
              return (
                <li key={s}>
                  <div className="flex items-center justify-between text-sm">
                    <span>{STATUS_LABEL[s]}</span>
                    <span className="text-muted-foreground">
                      {count} · {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={"h-full rounded-full " + STATUS_BAR[s]}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="top-title"
          className="mx-5 mt-5 rounded-3xl border border-border bg-card p-4"
        >
          <h2 id="top-title" className="text-lg font-semibold">
            Band terpopuler
          </h2>
          {stats.topBands.length > 0 ? (
            <ol className="mt-4 space-y-3.5">
              {stats.topBands.map((b, i) => (
                <li key={b.bandId} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-accent font-display text-sm font-bold text-primary-glow">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium">{b.bandName}</span>
                      <span className="shrink-0 text-muted-foreground">{b.count} pesanan</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-primary"
                        style={{ width: `${(b.count / maxTop) * 100}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Belum ada pesanan.</p>
          )}
        </section>

        <section aria-labelledby="recent-title" className="mt-6 px-5">
          <div className="flex items-center justify-between">
            <h2 id="recent-title" className="text-lg font-semibold">
              Pesanan terbaru
            </h2>
            <Link to="/admin/pesanan" className="text-sm font-medium text-primary-glow">
              Lihat semua
            </Link>
          </div>
          <ul className="mt-3 grid gap-2.5">
            {recent.map((o) => (
              <li
                key={o.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{o.bandName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {o.clientName} · {formatDate(o.eventDate)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={o.status} />
                  <span className="text-xs text-muted-foreground">{formatRupiah(o.total)}</span>
                </div>
              </li>
            ))}
            {recent.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                Belum ada pesanan.
              </li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
