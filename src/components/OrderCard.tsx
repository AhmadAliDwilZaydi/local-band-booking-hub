import { CalendarDays, Clock, MapPin, Phone, StickyNote, User } from "lucide-react";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

function Line({ icon: Icon, children }: { icon: typeof User; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary-glow" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export function OrderCard({
  order,
  showClient = false,
  footer,
}: {
  order: Order;
  showClient?: boolean;
  footer?: ReactNode;
}) {
  return (
    <article
      className="rounded-3xl border border-border bg-card p-4"
      aria-label={`Pesanan ${order.code}`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">{order.code}</p>
          <h2 className="truncate text-lg font-semibold">{order.bandName}</h2>
          <p className="truncate text-sm text-muted-foreground">{order.eventName}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="mt-3.5 space-y-2 text-sm text-muted-foreground">
        {showClient ? (
          <>
            <Line icon={User}>
              <span className="text-foreground">{order.clientName}</span>
            </Line>
            <Line icon={Phone}>{order.clientPhone}</Line>
          </>
        ) : null}
        <Line icon={CalendarDays}>{formatDate(order.eventDate, true)}</Line>
        <Line icon={Clock}>
          {order.startTime} WIB · {order.hours} jam
        </Line>
        <Line icon={MapPin}>{order.location}</Line>
        {order.notes ? <Line icon={StickyNote}>{order.notes}</Line> : null}
      </ul>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">Total biaya</span>
        <span className="font-display text-lg font-bold">{formatRupiah(order.total)}</span>
      </div>
      {footer ? <div className="mt-3">{footer}</div> : null}
    </article>
  );
}
