import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field, inputClass } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { validateBand, type BandErrors, type BandInput } from "@/lib/booking";
import { COVERS } from "@/lib/covers";
import { actions } from "@/lib/store";
import { COVER_KEYS, GENRES, type Band, type CoverKey } from "@/lib/types";

interface Draft {
  name: string;
  genre: string;
  city: string;
  pricePerHour: string;
  members: string;
  rating: string;
  description: string;
}

export function BandFormSheet({ band, onClose }: { band: Band | null; onClose: () => void }) {
  const [draft, setDraft] = useState<Draft>({
    name: band?.name ?? "",
    genre: band?.genre ?? "",
    city: band?.city ?? "",
    pricePerHour: band ? String(band.pricePerHour) : "",
    members: band ? String(band.members) : "",
    rating: band ? String(band.rating) : "4.5",
    description: band?.description ?? "",
  });
  const [cover, setCover] = useState<CoverKey>(band?.cover ?? "senja-akustik");
  const [available, setAvailable] = useState(band?.available ?? true);
  const [errors, setErrors] = useState<BandErrors>({});

  const set = (key: keyof Draft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const genreOptions =
    draft.genre && !GENRES.some((g) => g === draft.genre) ? [...GENRES, draft.genre] : GENRES;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const input: BandInput = {
      name: draft.name.trim(),
      genre: draft.genre,
      city: draft.city.trim(),
      pricePerHour: Number(draft.pricePerHour),
      members: Number(draft.members),
      rating: Number(draft.rating.replace(",", ".")),
      description: draft.description.trim(),
    };
    if (draft.pricePerHour.trim() === "") input.pricePerHour = Number.NaN;
    if (draft.members.trim() === "") input.members = Number.NaN;
    if (draft.rating.trim() === "") input.rating = Number.NaN;

    const found = validateBand(input);
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      document.getElementById(`band-${firstKey}`)?.focus();
      return;
    }
    if (band) {
      actions.updateBand(band.id, input, cover, available);
      toast.success(`${input.name} diperbarui.`);
    } else {
      actions.addBand(input, cover, available);
      toast.success(`${input.name} ditambahkan.`);
    }
    onClose();
  };

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92dvh] w-full max-w-[430px] overflow-x-hidden overflow-y-auto rounded-t-3xl border-border bg-background px-5 pt-6 pb-8"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-xl">
            {band ? "Ubah band" : "Tambah band"}
          </SheetTitle>
          <SheetDescription>
            {band ? "Perbarui data band lalu simpan." : "Lengkapi data band baru."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5">
          <Field id="band-name" label="Nama band" error={errors.name}>
            <Input
              id="band-name"
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={60}
              placeholder="Contoh: Senja Akustik"
              aria-invalid={Boolean(errors.name)}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="band-genre" label="Genre" error={errors.genre}>
              <Select value={draft.genre} onValueChange={(v) => set("genre", v)}>
                <SelectTrigger
                  id="band-genre"
                  aria-invalid={Boolean(errors.genre)}
                  className={inputClass + " w-full"}
                >
                  <SelectValue placeholder="Pilih genre" />
                </SelectTrigger>
                <SelectContent>
                  {genreOptions.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field id="band-city" label="Kota" error={errors.city}>
              <Input
                id="band-city"
                value={draft.city}
                onChange={(e) => set("city", e.target.value)}
                maxLength={40}
                placeholder="Contoh: Bandung"
                aria-invalid={Boolean(errors.city)}
                className={inputClass}
              />
            </Field>
          </div>

          <Field id="band-pricePerHour" label="Tarif per jam (Rp)" error={errors.pricePerHour}>
            <Input
              id="band-pricePerHour"
              type="number"
              inputMode="numeric"
              min={100000}
              step={50000}
              value={draft.pricePerHour}
              onChange={(e) => set("pricePerHour", e.target.value)}
              placeholder="2000000"
              aria-invalid={Boolean(errors.pricePerHour)}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="band-members" label="Jumlah personel" error={errors.members}>
              <Input
                id="band-members"
                type="number"
                inputMode="numeric"
                min={1}
                max={30}
                value={draft.members}
                onChange={(e) => set("members", e.target.value)}
                placeholder="4"
                aria-invalid={Boolean(errors.members)}
                className={inputClass}
              />
            </Field>
            <Field id="band-rating" label="Rating (0–5)" error={errors.rating}>
              <Input
                id="band-rating"
                type="number"
                inputMode="decimal"
                min={0}
                max={5}
                step={0.1}
                value={draft.rating}
                onChange={(e) => set("rating", e.target.value)}
                aria-invalid={Boolean(errors.rating)}
                className={inputClass}
              />
            </Field>
          </div>

          <Field id="band-description" label="Deskripsi" error={errors.description}>
            <Textarea
              id="band-description"
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={400}
              placeholder="Ceritakan gaya musik dan jenis acara yang cocok."
              aria-invalid={Boolean(errors.description)}
              className="min-h-28 rounded-2xl border-input bg-card px-4 py-3 text-base placeholder:text-muted-foreground/70 focus-visible:ring-2"
            />
          </Field>

          <fieldset className="min-w-0">
            <legend className="text-sm font-medium">Foto sampul</legend>
            <div className="no-scrollbar mt-2 flex gap-2.5 overflow-x-auto p-1">
              {COVER_KEYS.map((key) => {
                const selected = cover === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Foto ${COVERS[key].label}`}
                    onClick={() => setCover(key)}
                    className={
                      "relative size-20 shrink-0 overflow-hidden rounded-2xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring " +
                      (selected ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100")
                    }
                  >
                    <img
                      src={COVERS[key].src}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                    {selected ? (
                      <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <label htmlFor="band-available" className="min-w-0">
              <span className="block text-sm font-medium">Menerima pesanan</span>
              <span className="block text-xs text-muted-foreground">
                Jika dimatikan, client tidak bisa memesan band ini.
              </span>
            </label>
            <Switch id="band-available" checked={available} onCheckedChange={setAvailable} />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="h-12 rounded-2xl text-base"
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="h-12 rounded-2xl bg-gradient-primary text-base font-semibold text-primary-foreground shadow-glow hover:opacity-90"
            >
              Simpan
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
