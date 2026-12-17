import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, SearchX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { BackLink, EmptyState } from "@/components/AppShell";
import { Field, inputClass } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_HOURS,
  MIN_HOURS,
  computeTotal,
  validateBooking,
  type BookingErrors,
  type BookingInput,
} from "@/lib/booking";
import { COVERS } from "@/lib/covers";
import { formatRupiah, todayISO } from "@/lib/format";
import { actions, useAppState, useCurrentUser } from "@/lib/store";

export const Route = createFileRoute("/client/band/$bandId_/pesan")({
  head: () => ({
    meta: [
      { title: "Form Pemesanan — GigConnect" },
      { name: "description", content: "Isi detail acara untuk memesan band." },
      { property: "og:title", content: "Form Pemesanan — GigConnect" },
      { property: "og:description", content: "Isi detail acara untuk memesan band." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingPage,
});

const textareaClass =
  "min-h-24 rounded-2xl border-input bg-card px-4 py-3 text-base placeholder:text-muted-foreground/70 focus-visible:ring-2";

function BookingPage() {
  const { bandId } = Route.useParams();
  const { bands } = useAppState();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const band = bands.find((b) => b.id === bandId);

  const [form, setForm] = useState<BookingInput>({
    eventName: "",
    eventDate: "",
    startTime: "19:00",
    hours: 2,
    location: "",
    clientPhone: user?.phone ?? "",
    notes: "",
  });
  const [errors, setErrors] = useState<BookingErrors>({});

  if (!band || !band.available || !user) {
    return (
      <div className="pt-6">
        <div className="px-5 pb-6">
          <BackLink to="/client" label="Kembali ke beranda" />
        </div>
        <EmptyState
          icon={SearchX}
          title={band ? "Band tidak tersedia" : "Band tidak ditemukan"}
          description={
            band
              ? "Band ini sedang tidak menerima pesanan."
              : "Band ini mungkin sudah dihapus dari daftar."
          }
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

  const set = <K extends keyof BookingInput>(key: K, value: BookingInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const total = computeTotal(band.pricePerHour, form.hours);
  const today = todayISO();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateBooking(form, todayISO());
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
      toast.error("Periksa kembali isian form.");
      return;
    }
    const order = actions.createOrder(band, user, form);
    toast.success(`Pesanan ${order.code} terkirim. Menunggu konfirmasi admin.`);
    void navigate({ to: "/client/pesanan" });
  };

  return (
    <div>
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-5 pt-6 pb-4">
        <BackLink to="/client/band/$bandId" params={{ bandId: band.id }} label="Kembali ke detail band" />
        <h1 className="truncate text-2xl font-bold">Form pemesanan</h1>
      </header>

      <div className="mx-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 rounded-3xl border border-border bg-card p-3">
        <img
          src={COVERS[band.cover].src}
          alt={`Foto ${band.name}`}
          className="size-16 rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold">{band.name}</p>
          <p className="truncate text-sm text-muted-foreground">
            {band.genre} · {band.city} · {formatRupiah(band.pricePerHour)}/jam
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5 px-5">
        <Field id="eventName" label="Nama acara" error={errors.eventName}>
          <Input
            id="eventName"
            value={form.eventName}
            onChange={(e) => set("eventName", e.target.value)}
            placeholder="Contoh: Resepsi pernikahan"
            maxLength={80}
            aria-invalid={Boolean(errors.eventName)}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field id="eventDate" label="Tanggal acara" error={errors.eventDate}>
            <Input
              id="eventDate"
              type="date"
              min={today}
              value={form.eventDate}
              onChange={(e) => set("eventDate", e.target.value)}
              aria-invalid={Boolean(errors.eventDate)}
              className={inputClass}
            />
          </Field>
          <Field id="startTime" label="Jam mulai" error={errors.startTime}>
            <Input
              id="startTime"
              type="time"
              value={form.startTime}
              onChange={(e) => set("startTime", e.target.value)}
              aria-invalid={Boolean(errors.startTime)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="space-y-2">
          <p id="hours-label" className="text-sm font-medium">
            Durasi tampil
          </p>
          <div
            role="group"
            aria-labelledby="hours-label"
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-input bg-card p-1.5"
          >
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Kurangi durasi"
              disabled={form.hours <= MIN_HOURS}
              onClick={() => set("hours", form.hours - 1)}
              className="size-10 rounded-xl"
            >
              <Minus />
            </Button>
            <output id="hours" className="text-center text-base font-semibold" aria-live="polite">
              {form.hours} jam
            </output>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Tambah durasi"
              disabled={form.hours >= MAX_HOURS}
              onClick={() => set("hours", form.hours + 1)}
              className="size-10 rounded-xl"
            >
              <Plus />
            </Button>
          </div>
          {errors.hours ? (
            <p role="alert" className="text-sm text-destructive">
              {errors.hours}
            </p>
          ) : null}
        </div>

        <Field id="location" label="Lokasi acara" error={errors.location}>
          <Textarea
            id="location"
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Nama gedung, alamat, dan kota"
            maxLength={200}
            aria-invalid={Boolean(errors.location)}
            className={textareaClass}
          />
        </Field>

        <Field id="clientPhone" label="Nomor HP" error={errors.clientPhone}>
          <Input
            id="clientPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.clientPhone}
            onChange={(e) => set("clientPhone", e.target.value)}
            placeholder="081234567890"
            maxLength={16}
            aria-invalid={Boolean(errors.clientPhone)}
            className={inputClass}
          />
        </Field>

        <Field
          id="notes"
          label="Catatan (opsional)"
          error={errors.notes}
          hint={`${form.notes.length}/300 karakter`}
        >
          <Textarea
            id="notes"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Permintaan lagu, susunan acara, dan lainnya"
            maxLength={300}
            className={textareaClass}
          />
        </Field>

        <section
          aria-label="Ringkasan biaya"
          className="rounded-3xl border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {formatRupiah(band.pricePerHour)} × {form.hours} jam
            </span>
            <span>{formatRupiah(total)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="font-medium">Total biaya</span>
            <span className="font-display text-2xl font-bold" data-testid="booking-total">
              {formatRupiah(total)}
            </span>
          </div>
        </section>

        <Button
          type="submit"
          className="h-12 w-full rounded-2xl bg-gradient-primary text-base font-semibold text-primary-foreground shadow-glow hover:opacity-90"
        >
          Kirim pesanan
        </Button>
      </form>
    </div>
  );
}
