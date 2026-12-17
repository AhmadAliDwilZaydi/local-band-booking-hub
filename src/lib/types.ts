export type Role = "admin" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone: string;
}

export const COVER_KEYS = [
  "senja-akustik",
  "kopi-hitam",
  "gamelan-groove",
  "malam-minggu",
  "jazz-kota-tua",
  "rindu-dangdut",
  "baja-hitam",
  "keroncong-tugu",
  "langit-biru",
  "pantai-reggae",
] as const;
export type CoverKey = (typeof COVER_KEYS)[number];

export const GENRES = [
  "Akustik",
  "Pop",
  "Etnik",
  "Top 40",
  "Jazz",
  "Dangdut",
  "Rock",
  "Keroncong",
  "Indie",
  "Reggae",
] as const;

export interface Band {
  id: string;
  name: string;
  genre: string;
  city: string;
  pricePerHour: number;
  rating: number;
  members: number;
  description: string;
  cover: CoverKey;
  available: boolean;
}

export const ORDER_STATUSES = ["menunggu", "dikonfirmasi", "selesai", "ditolak"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string;
  code: string;
  bandId: string;
  bandName: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  eventName: string;
  eventDate: string; // yyyy-mm-dd
  startTime: string; // HH:mm
  hours: number;
  location: string;
  notes: string;
  total: number;
  status: OrderStatus;
  createdAt: string; // ISO
}

export interface AppState {
  bands: Band[];
  orders: Order[];
  sessionUserId: string | null;
}
