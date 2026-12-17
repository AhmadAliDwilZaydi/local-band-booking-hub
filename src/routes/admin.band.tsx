import { createFileRoute } from "@tanstack/react-router";
import { Music, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, PageHeader } from "@/components/AppShell";
import { AvailabilityTag, Rating } from "@/components/BandCard";
import { BandFormSheet } from "@/components/BandFormSheet";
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
import { COVERS } from "@/lib/covers";
import { formatRupiah } from "@/lib/format";
import { actions, useAppState } from "@/lib/store";
import type { Band } from "@/lib/types";

export const Route = createFileRoute("/admin/band")({
  head: () => ({
    meta: [
      { title: "Data Band — GigConnect" },
      { name: "description", content: "Tambah, ubah, dan hapus data band di GigConnect." },
      { property: "og:title", content: "Data Band — GigConnect" },
      { property: "og:description", content: "Tambah, ubah, dan hapus data band di GigConnect." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ManageBands,
});

type FormState = { mode: "add" } | { mode: "edit"; band: Band } | null;

function ManageBands() {
  const { bands } = useAppState();
  const [form, setForm] = useState<FormState>(null);
  const [deleting, setDeleting] = useState<Band | null>(null);

  return (
    <div>
      <PageHeader eyebrow={`${bands.length} band terdaftar`} title="Data band" />

      <div className="px-5">
        <Button
          onClick={() => setForm({ mode: "add" })}
          className="h-12 w-full rounded-2xl bg-gradient-primary text-base font-semibold text-primary-foreground shadow-glow hover:opacity-90"
        >
          <Plus /> Tambah band
        </Button>
      </div>

      <div className="mt-4">
        {bands.length > 0 ? (
          <ul className="grid gap-3 px-5">
            {bands.map((band) => (
              <li
                key={band.id}
                aria-label={band.name}
                className="rounded-3xl border border-border bg-card p-3"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5">
                  <img
                    src={COVERS[band.cover].src}
                    alt={`Foto ${band.name}`}
                    loading="lazy"
                    className="size-20 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-base font-semibold">{band.name}</h2>
                      <Rating value={band.rating} />
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {band.genre} · {band.city} · {band.members} personel
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-primary-glow">
                        {formatRupiah(band.pricePerHour)}
                        <span className="font-normal text-muted-foreground"> /jam</span>
                      </p>
                      <AvailabilityTag available={band.available} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-3">
                  <Button
                    variant="secondary"
                    onClick={() => setForm({ mode: "edit", band })}
                    className="h-10 rounded-xl"
                  >
                    <Pencil /> Ubah
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setDeleting(band)}
                    className="h-10 rounded-xl border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 /> Hapus
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Music}
            title="Belum ada band"
            description="Tambahkan band pertama agar client bisa mulai memesan."
          />
        )}
      </div>

      {form ? (
        <BandFormSheet
          key={form.mode === "edit" ? form.band.id : "add"}
          band={form.mode === "edit" ? form.band : null}
          onClose={() => setForm(null)}
        />
      ) : null}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="max-w-[380px] rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Band ini tidak akan tampil lagi untuk client. Pesanan yang sudah ada tetap tersimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="h-11 rounded-2xl">Batal</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-2xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  actions.deleteBand(deleting.id);
                  toast.success(`${deleting.name} dihapus.`);
                }
                setDeleting(null);
              }}
            >
              Ya, hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
