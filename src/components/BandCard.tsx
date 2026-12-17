import { Link } from "@tanstack/react-router";
import { MapPin, Star, Users } from "lucide-react";

import { COVERS } from "@/lib/covers";
import { formatRupiahShort } from "@/lib/format";
import type { Band } from "@/lib/types";

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold">
      <Star className="size-3.5 fill-warning text-warning" />
      {value.toFixed(1).replace(".", ",")}
    </span>
  );
}

export function AvailabilityTag({ available }: { available: boolean }) {
  return (
    <span
      className={
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold " +
        (available ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")
      }
    >
      {available ? "Tersedia" : "Tidak tersedia"}
    </span>
  );
}

/** Wide card used in the featured carousel. */
export function BandFeatureCard({ band, eager = false }: { band: Band; eager?: boolean }) {
  return (
    <Link
      to="/client/band/$bandId"
      params={{ bandId: band.id }}
      className="group relative block h-52 w-64 shrink-0 snap-start overflow-hidden rounded-3xl border border-border focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <img
        src={COVERS[band.cover].src}
        alt={`Foto ${band.name}`}
        loading={eager ? "eager" : "lazy"}
        {...(eager ? { fetchPriority: "high" as const } : {})}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-surface via-surface/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <span className="rounded-full bg-primary/90 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
          {band.genre}
        </span>
        <p className="mt-2 truncate font-display text-lg font-bold">{band.name}</p>
        <div className="mt-0.5 flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{band.city}</span>
          </span>
          <Rating value={band.rating} />
        </div>
      </div>
    </Link>
  );
}

/** Compact row used in lists and search results. */
export function BandRow({ band }: { band: Band }) {
  return (
    <Link
      to="/client/band/$bandId"
      params={{ bandId: band.id }}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 rounded-3xl border border-border bg-card p-3 transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <img
        src={COVERS[band.cover].src}
        alt={`Foto ${band.name}`}
        loading="lazy"
        className="size-24 shrink-0 rounded-2xl object-cover"
      />
      <div className="flex min-w-0 flex-col justify-between py-0.5">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-display text-base font-semibold">{band.name}</p>
            <Rating value={band.rating} />
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <span className="truncate">
              {band.genre} · {band.city}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Users className="size-3.5" />
              {band.members}
            </span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm">
            <span className="font-semibold text-primary-glow">
              {formatRupiahShort(band.pricePerHour)}
            </span>
            <span className="text-muted-foreground"> /jam</span>
          </p>
          <AvailabilityTag available={band.available} />
        </div>
      </div>
    </Link>
  );
}
