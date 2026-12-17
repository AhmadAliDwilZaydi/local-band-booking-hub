import { createFileRoute } from "@tanstack/react-router";
import { CalendarX, Check, CircleCheckBig, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader } from "@/components/AppShell";
import { OrderCard } from "@/components/OrderCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { STATUS_LABEL } from "@/lib/format";
import { actions, useAppState } from "@/lib/store";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";

interface PesananSearch {
  status?: OrderStatus;
}

export const Route = createFileRoute("/admin/pesanan")({
  validateSearch: (search: Record<string, unknown>): PesananSearch => {
    const status = ORDER_STATUSES.find((s) => s === search["status"]);
    return status ? { status } : {};
  },
  head: () => ({
    meta: [
      { title: "Kelola Pesanan — GigConnect" },
      { name: "description", content: "Konfirmasi, tolak, dan selesaikan pesanan band." },
      { property: "og:title", content: "Kelola Pesanan — GigConnect" },
      { property: "og:description", content: "Konfirmasi, tolak, dan selesaikan pesanan band." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ManageOrders,
});

const DONE_MESSAGE: Record<OrderStatus, string> = {
  menunggu: "",
  dikonfirmasi: "dikonfirmasi",
  ditolak: "ditolak",
  selesai: "ditandai selesai",
};

function ManageOrders() {
  const { orders } = useAppState();
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [rejecting, setRejecting] = useState<Order | null>(null);

  const sorted = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = status ? sorted.filter((o) => o.status === status) : sorted;
  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;

  const pick = (next: OrderStatus | null) =>
    void navigate({ to: ".", search: next ? { status: next } : {}, replace: true });

  const change = (order: Order, next: OrderStatus) => {
    if (actions.setOrderStatus(order.id, next)) {
      toast.success(`Pesanan ${order.code} ${DONE_MESSAGE[next]}.`);
    } else {
      toast.error("Status pesanan tidak bisa diubah.");
    }
  };

  return (
    <div>
      <PageHeader eyebrow={`${orders.length} pesanan`} title="Kelola pesanan" />

      <div
        className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1"
        role="group"
        aria-label="Filter status"
      >
        <Chip active={!status} onClick={() => pick(null)}>
          Semua ({orders.length})
        </Chip>
        {ORDER_STATUSES.map((s) => (
          <Chip key={s} active={status === s} onClick={() => pick(s)}>
            {STATUS_LABEL[s]} ({count(s)})
          </Chip>
        ))}
      </div>

      <div className="mt-4">
        {shown.length > 0 ? (
          <div className="grid gap-3 px-5">
            {shown.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                showClient
                footer={
                  order.status === "menunggu" ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button
                        variant="outline"
                        onClick={() => setRejecting(order)}
                        className="h-11 rounded-2xl border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X /> Tolak
                      </Button>
                      <Button
                        onClick={() => change(order, "dikonfirmasi")}
                        className="h-11 rounded-2xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        <Check /> Konfirmasi
                      </Button>
                    </div>
                  ) : order.status === "dikonfirmasi" ? (
                    <Button
                      variant="secondary"
                      onClick={() => change(order, "selesai")}
                      className="h-11 w-full rounded-2xl font-semibold"
                    >
                      <CircleCheckBig /> Tandai selesai
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarX}
            title="Tidak ada pesanan"
            description={
              status ? "Tidak ada pesanan dengan status ini." : "Belum ada pesanan yang masuk."
            }
          />
        )}
      </div>

      <AlertDialog open={rejecting !== null} onOpenChange={(open) => !open && setRejecting(null)}>
        <AlertDialogContent className="max-w-[380px] rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Tolak pesanan {rejecting?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              Pesanan {rejecting?.eventName} dari {rejecting?.clientName} akan ditolak dan tidak
              bisa dikonfirmasi lagi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="h-11 rounded-2xl">Batal</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-2xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (rejecting) change(rejecting, "ditolak");
                setRejecting(null);
              }}
            >
              Ya, tolak
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
