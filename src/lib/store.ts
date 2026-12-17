import { useSyncExternalStore } from "react";
import { canTransition, computeTotal, type BandInput, type BookingInput } from "./booking";
import { SEED_STATE, USERS } from "./seed";
import type { AppState, Band, CoverKey, Order, OrderStatus, User } from "./types";

const STORAGE_KEY = "gigconnect:data:v1";

let state: AppState = SEED_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function isAppState(value: unknown): value is AppState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v["bands"]) && Array.isArray(v["orders"]);
}

function readStorage(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!isAppState(parsed)) return SEED_STATE;
    return {
      bands: parsed.bands,
      orders: parsed.orders,
      sessionUserId: typeof parsed.sessionUserId === "string" ? parsed.sessionUserId : null,
    };
  } catch {
    return SEED_STATE;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = readStorage();
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    state = readStorage();
    listeners.forEach((l) => l());
  });
}

function setState(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Penyimpanan penuh atau diblokir: data tetap ada selama tab terbuka.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AppState {
  ensureLoaded();
  return state;
}

function getServerSnapshot(): AppState {
  return SEED_STATE;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};
/** False during server render and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function findUser(id: string | null): User | null {
  if (!id) return null;
  return USERS.find((u) => u.id === id) ?? null;
}

export function useCurrentUser(): User | null {
  return findUser(useAppState().sessionUserId);
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export const actions = {
  login(email: string, password: string): User | null {
    ensureLoaded();
    const user = USERS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) return null;
    setState({ ...state, sessionUserId: user.id });
    return user;
  },

  logout() {
    ensureLoaded();
    setState({ ...state, sessionUserId: null });
  },

  addBand(input: BandInput, cover: CoverKey, available: boolean): Band {
    ensureLoaded();
    const band: Band = { id: newId("b"), ...input, cover, available };
    setState({ ...state, bands: [band, ...state.bands] });
    return band;
  },

  updateBand(id: string, input: BandInput, cover: CoverKey, available: boolean) {
    ensureLoaded();
    setState({
      ...state,
      bands: state.bands.map((b) => (b.id === id ? { ...b, ...input, cover, available } : b)),
    });
  },

  deleteBand(id: string) {
    ensureLoaded();
    setState({ ...state, bands: state.bands.filter((b) => b.id !== id) });
  },

  createOrder(band: Band, client: User, input: BookingInput): Order {
    ensureLoaded();
    const maxCode = state.orders.reduce((max, o) => {
      const n = Number(o.code.replace(/\D/g, ""));
      return Number.isFinite(n) && n > max ? n : max;
    }, 1000);
    const order: Order = {
      id: newId("o"),
      code: `GC-${maxCode + 1}`,
      bandId: band.id,
      bandName: band.name,
      clientId: client.id,
      clientName: client.name,
      clientPhone: input.clientPhone.trim(),
      eventName: input.eventName.trim(),
      eventDate: input.eventDate,
      startTime: input.startTime,
      hours: input.hours,
      location: input.location.trim(),
      notes: input.notes.trim(),
      total: computeTotal(band.pricePerHour, input.hours),
      status: "menunggu",
      createdAt: new Date().toISOString(),
    };
    setState({ ...state, orders: [order, ...state.orders] });
    return order;
  },

  /** Returns false when the status change is not allowed. */
  setOrderStatus(id: string, status: OrderStatus): boolean {
    ensureLoaded();
    const order = state.orders.find((o) => o.id === id);
    if (!order || !canTransition(order.status, status)) return false;
    setState({
      ...state,
      orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    });
    return true;
  },
};
