import { STATUS_LABEL } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<OrderStatus, string> = {
  menunggu: "bg-warning/15 text-warning",
  dikonfirmasi: "bg-info/15 text-info",
  selesai: "bg-success/15 text-success",
  ditolak: "bg-destructive/15 text-destructive",
};

export const STATUS_BAR: Record<OrderStatus, string> = {
  menunggu: "bg-warning",
  dikonfirmasi: "bg-info",
  selesai: "bg-success",
  ditolak: "bg-destructive",
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        STYLES[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", STATUS_BAR[status])} />
      {STATUS_LABEL[status]}
    </span>
  );
}
