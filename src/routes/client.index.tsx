import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/AppShell";
import { BandFeatureCard, BandRow } from "@/components/BandCard";
import { useAppState, useCurrentUser } from "@/lib/store";

export const Route = createFileRoute("/client/")({
  head: () => ({
    meta: [
      { title: "Beranda — GigConnect" },
      { name: "description", content: "Temukan band lokal unggulan untuk acara Anda." },
      { property: "og:title", content: "Beranda — GigConnect" },
      { property: "og:description", content: "Temukan band lokal unggulan untuk acara Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClientHome,
});

function ClientHome() {
  const { bands } = useAppState();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const featured = [...bands]
    .filter((b) => b.available)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);
  const genres = [...new Set(bands.map((b) => b.genre))];

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    void navigate({ to: "/client/cari", search: q ? { q } : {} });
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-stage" />
      <div className="relative">
        <PageHeader
          eyebrow={`Halo, ${user?.name.split(" ")[0] ?? "Client"}`}
          title="Cari band untuk acaramu"
        />

        <form onSubmit={onSearch} role="search" className="px-5">
          <label htmlFor="home-search" className="sr-only">
            Cari band
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              id="home-search"
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nama band, genre, atau kota"
              className="h-13 w-full rounded-2xl border border-input bg-card pr-4 pl-12 text-base placeholder:text-muted-foreground/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </form>

        <section aria-labelledby="genre-title" className="mt-6">
          <h2 id="genre-title" className="px-5 text-lg font-semibold">
            Genre
          </h2>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
            {genres.map((genre) => (
              <Link
                key={genre}
                to="/client/cari"
                search={{ genre }}
                className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {genre}
              </Link>
            ))}
          </div>
        </section>

        {featured.length > 0 ? (
          <section aria-labelledby="featured-title" className="mt-7">
            <h2 id="featured-title" className="px-5 text-lg font-semibold">
              Band unggulan
            </h2>
            <div className="no-scrollbar mt-3 flex snap-x gap-3.5 overflow-x-auto scroll-px-5 px-5 pb-1">
              {featured.map((band, i) => (
                <BandFeatureCard key={band.id} band={band} eager={i < 2} />
              ))}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="all-title" className="mt-7">
          <div className="flex items-center justify-between px-5">
            <h2 id="all-title" className="text-lg font-semibold">
              Semua band
            </h2>
            <span className="text-sm text-muted-foreground">{bands.length} band</span>
          </div>
          <div className="mt-3 grid gap-3 px-5">
            {bands.map((band) => (
              <BandRow key={band.id} band={band} />
            ))}
            {bands.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada band yang terdaftar.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
