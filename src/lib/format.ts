import type { OrderStatus } from "./types";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number): string {
  return rupiah.format(value).replace(/\s/g, "");
}

export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) return `Rp${trim(value / 1_000_000_000)} M`;
  if (value >= 1_000_000) return `Rp${trim(value / 1_000_000)} jt`;
  if (value >= 1_000) return `Rp${trim(value / 1_000)} rb`;
  return `Rp${value}`;
}

function trim(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "").replace(".", ",");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** Formats a yyyy-mm-dd date without timezone shifts. */
export function formatDate(isoDate: string, withDay = false): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const label = `${d} ${MONTHS[m - 1] ?? ""} ${y}`;
  if (!withDay) return label;
  const day = DAYS[new Date(y, m - 1, d).getDay()] ?? "";
  return `${day}, ${label}`;
}

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  menunggu: "Menunggu",
  dikonfirmasi: "Dikonfirmasi",
  selesai: "Selesai",
  ditolak: "Ditolak",
};
