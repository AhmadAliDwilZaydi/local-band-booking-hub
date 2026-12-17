import { Link, createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, Music2, SearchX, Users } from "lucide-react";

import { BackLink, EmptyState } from "@/components/AppShell";
import { AvailabilityTag, Rating } from "@/components/BandCard";
import { COVERS } from "@/lib/covers";
import { formatRupiah } from "@/lib/format";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/client/band/$bandId")({
  head: () => ({
    meta: [
      { title: "Detail Band — GigConnect" },
      { name: "description", content: "Lihat profil, tarif, dan ketersediaan band." },
      { property: "og:title", content: "Detail Band — GigConnect" },
      { property: "og:description", content: "Lihat profil, tarif, dan ketersediaan band." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BandDetail,
});

function BandDetail() {
  const { bandId } = Route.useParams();
  const { bands } = useAppState();
  const band = bands.find((b) => b.id === bandId);

  if (!band) {
    return (
      <div className="pt-6">
        <div className="px-5 pb-6">
          <BackLink to="/client" label="Kembali ke beranda" />
        </div>
        <EmptyState
          icon={SearchX}
          title="Band tidak ditemukan"
          description="Band ini mungkin sudah dihapus dari daftar."
          action={
            <Link
              to="/client/cari"
              className="inline-flex h-11 items-center rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Cari band lain
            </Link>
          }
        />
      </div>
    );
  }

  const facts = [
    { icon: Music2, label: "Genre", value: band.genre },
    { icon: MapPin, label: "Kota", value: band.city },
    { icon: Users, label: "Personel", value: `${band.members} orang` },
    { icon: Clock, label: "Durasi", value: "1–8 jam" },
  ];

  return (
    <article>
      <div className="relative h-80">
        <img
          src={COVERS[band.cover].src}
          alt={`Foto ${band.name}`}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-surface/40" />
        <div className="absolute top-5 left-5">
          <BackLink to="/client" label="Kembali ke beranda" />
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
          <AvailabilityTag available={band.available} />
          <h1 className="mt-2 text-3xl leading-tight font-extrabold">{band.name}</h1>
          <div className="mt-1.5 flex items-center gap-3 text-sm text-muted-foreground">
            <Rating value={band.rating} />
            <span>
              {band.genre} · {band.city}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pt-2">
        <dl className="grid grid-cols-2 gap-3">
          {facts.map((f) => (
            <div
              key={f.label}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary-glow">
                <f.icon className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{f.label}</dt>
                <dd className="truncate text-sm font-semibold">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <section className="mt-6" aria-labelledby="about-title">
          <h2 id="about-title" className="text-lg font-semibold">
            Tentang band
          </h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{band.description}</p>
        </section>

        <div className="mt-6 rounded-3xl border border-border bg-card p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Tarif</p>
              <p className="font-display text-2xl font-bold">
                {formatRupiah(band.pricePerHour)}
                <span className="font-sans text-sm font-normal text-muted-foreground"> /jam</span>
              </p>
            </div>
          </div>
          {band.available ? (
            <Link
              to="/client/band/$bandId/pesan"
              params={{ bandId: band.id }}
              className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-gradient-primary text-base font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              Pesan sekarang
            </Link>
          ) : (
            <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
              Band ini sedang tidak menerima pesanan.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
