import type { Band, Order, OrderStatus } from "./types";

export const MIN_HOURS = 1;
export const MAX_HOURS = 8;

/** Total biaya = tarif per jam x durasi (jam). */
export function computeTotal(pricePerHour: number, hours: number): number {
  return pricePerHour * hours;
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  menunggu: ["dikonfirmasi", "ditolak"],
  dikonfirmasi: ["selesai"],
  selesai: [],
  ditolak: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export interface BookingInput {
  eventName: string;
  eventDate: string;
  startTime: string;
  hours: number;
  location: string;
  clientPhone: string;
  notes: string;
}

export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

export function validateBooking(input: BookingInput, today: string): BookingErrors {
  const errors: BookingErrors = {};
  if (input.eventName.trim().length < 3) errors.eventName = "Nama acara minimal 3 karakter.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.eventDate)) errors.eventDate = "Pilih tanggal acara.";
  else if (input.eventDate < today) errors.eventDate = "Tanggal acara tidak boleh sudah lewat.";
  if (!/^\d{2}:\d{2}$/.test(input.startTime)) errors.startTime = "Pilih jam mulai.";
  if (!Number.isInteger(input.hours) || input.hours < MIN_HOURS || input.hours > MAX_HOURS)
    errors.hours = `Durasi ${MIN_HOURS}–${MAX_HOURS} jam.`;
  if (input.location.trim().length < 5) errors.location = "Isi alamat lokasi acara.";
  if (!/^(\+62|0)8\d{7,11}$/.test(input.clientPhone.replace(/[\s-]/g, "")))
    errors.clientPhone = "Nomor HP tidak valid, contoh 081234567890.";
  if (input.notes.length > 300) errors.notes = "Catatan maksimal 300 karakter.";
  return errors;
}

export interface BandInput {
  name: string;
  genre: string;
  city: string;
  pricePerHour: number;
  members: number;
  rating: number;
  description: string;
}

export type BandErrors = Partial<Record<keyof BandInput, string>>;

export function validateBand(input: BandInput): BandErrors {
  const errors: BandErrors = {};
  if (input.name.trim().length < 2) errors.name = "Nama band wajib diisi.";
  if (!input.genre.trim()) errors.genre = "Pilih genre.";
  if (input.city.trim().length < 2) errors.city = "Kota wajib diisi.";
  if (!Number.isFinite(input.pricePerHour) || input.pricePerHour < 100_000)
    errors.pricePerHour = "Tarif minimal Rp100.000 per jam.";
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 30)
    errors.members = "Jumlah personel 1–30.";
  if (!Number.isFinite(input.rating) || input.rating < 0 || input.rating > 5)
    errors.rating = "Rating 0–5.";
  if (input.description.trim().length < 10) errors.description = "Deskripsi minimal 10 karakter.";
  return errors;
}

export interface Stats {
  totalBands: number;
  availableBands: number;
  totalOrders: number;
  byStatus: Record<OrderStatus, number>;
  /** Pendapatan = total pesanan berstatus dikonfirmasi + selesai. */
  revenue: number;
  topBands: { bandId: string; bandName: string; count: number }[];
}

export function computeStats(bands: Band[], orders: Order[]): Stats {
  const byStatus: Record<OrderStatus, number> = {
    menunggu: 0,
    dikonfirmasi: 0,
    selesai: 0,
    ditolak: 0,
  };
  let revenue = 0;
  const counts = new Map<string, { bandId: string; bandName: string; count: number }>();
  for (const o of orders) {
    byStatus[o.status] += 1;
    if (o.status === "dikonfirmasi" || o.status === "selesai") revenue += o.total;
    const entry = counts.get(o.bandId) ?? { bandId: o.bandId, bandName: o.bandName, count: 0 };
    entry.count += 1;
    counts.set(o.bandId, entry);
  }
  const topBands = [...counts.values()]
    .sort((a, b) => b.count - a.count || a.bandName.localeCompare(b.bandName))
    .slice(0, 3);
  return {
    totalBands: bands.length,
    availableBands: bands.filter((b) => b.available).length,
    totalOrders: orders.length,
    byStatus,
    revenue,
    topBands,
  };
}
