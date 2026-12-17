import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX, X } from "lucide-react";
import { useState } from "react";

import { Chip, EmptyState, PageHeader } from "@/components/AppShell";
import { BandRow } from "@/components/BandCard";
import { useAppState } from "@/lib/store";

interface CariSearch {
  q?: string;
  genre?: string;
}

export const Route = createFileRoute("/client/cari")({
  validateSearch: (search: Record<string, unknown>): CariSearch => {
    const q = search["q"];
    const genre = search["genre"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof genre === "string" && genre ? { genre } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Cari Band — GigConnect" },
      { name: "description", content: "Cari band lokal berdasarkan nama, genre, atau kota." },
      { property: "og:title", content: "Cari Band — GigConnect" },
      {
        property: "og:description",
        content: "Cari band lokal berdasarkan nama, genre, atau kota.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { bands } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const genre = search.genre ?? "";
  const [query, setQuery] = useState(search.q ?? "");

  const apply = (nextQ: string, nextGenre: string) => {
    const q = nextQ.trim();
    void navigate({
      to: ".",
      search: { ...(q ? { q } : {}), ...(nextGenre ? { genre: nextGenre } : {}) },
      replace: true,
    });
  };

  const genres = [...new Set(bands.map((b) => b.genre))];
  const needle = query.trim().toLowerCase();
  const results = bands.filter((b) => {
    if (genre && b.genre !== genre) return false;
    if (!needle) return true;
    return [b.name, b.genre, b.city].some((v) => v.toLowerCase().includes(needle));
  });

  return (
    <div>
      <PageHeader title="Cari band" />
      <div className="px-5" role="search">
        <label htmlFor="band-search" className="sr-only">
          Cari band
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            id="band-search"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              apply(e.target.value, genre);
            }}
            placeholder="Nama band, genre, atau kota"
            className="h-13 w-full rounded-2xl border border-input bg-card pr-12 pl-12 text-base placeholder:text-muted-foreground/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          />
          {query ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                setQuery("");
                apply("", genre);
              }}
              className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5 pb-1"
        role="group"
        aria-label="Filter genre"
      >
        <Chip active={genre === ""} onClick={() => apply(query, "")}>
          Semua
        </Chip>
        {genres.map((g) => (
          <Chip key={g} active={genre === g} onClick={() => apply(query, genre === g ? "" : g)}>
            {g}
          </Chip>
        ))}
      </div>

      <p className="mt-5 px-5 text-sm text-muted-foreground" aria-live="polite">
        {results.length} band ditemukan
      </p>

      <div className="mt-3 grid gap-3">
        {results.length > 0 ? (
          <div className="grid gap-3 px-5">
            {results.map((band) => (
              <BandRow key={band.id} band={band} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={SearchX}
            title="Band tidak ditemukan"
            description="Coba kata kunci lain atau pilih genre yang berbeda."
          />
        )}
      </div>
    </div>
  );
}
