import { describe, expect, it } from "vitest";
import { canTransition, computeStats, computeTotal, validateBooking } from "@/lib/booking";
import { SEED_BANDS, SEED_ORDERS } from "@/lib/seed";

describe("aturan pemesanan", () => {
  it("total = tarif per jam x durasi", () => {
    expect(computeTotal(2_500_000, 3)).toBe(7_500_000);
  });

  it("hanya pesanan menunggu yang bisa dikonfirmasi atau ditolak", () => {
    expect(canTransition("menunggu", "dikonfirmasi")).toBe(true);
    expect(canTransition("menunggu", "ditolak")).toBe(true);
    expect(canTransition("dikonfirmasi", "selesai")).toBe(true);
    expect(canTransition("ditolak", "dikonfirmasi")).toBe(false);
    expect(canTransition("selesai", "menunggu")).toBe(false);
    expect(canTransition("menunggu", "selesai")).toBe(false);
  });

  it("menolak tanggal yang sudah lewat dan nomor HP yang salah", () => {
    const errors = validateBooking(
      {
        eventName: "Pesta",
        eventDate: "2026-12-01",
        startTime: "19:00",
        hours: 2,
        location: "Jl. Braga 61, Bandung",
        clientPhone: "12345",
        notes: "",
      },
      "2026-12-17",
    );
    expect(errors.eventDate).toBeDefined();
    expect(errors.clientPhone).toBeDefined();
    expect(errors.eventName).toBeUndefined();
  });
});

describe("data mockup", () => {
  it("berisi 10 band dan 15 pesanan", () => {
    expect(SEED_BANDS).toHaveLength(10);
    expect(SEED_ORDERS).toHaveLength(15);
  });

  it("pendapatan hanya dari pesanan dikonfirmasi dan selesai", () => {
    const stats = computeStats(SEED_BANDS, SEED_ORDERS);
    const expected = SEED_ORDERS.filter(
      (o) => o.status === "dikonfirmasi" || o.status === "selesai",
    ).reduce((sum, o) => sum + o.total, 0);
    expect(stats.revenue).toBe(expected);
    expect(stats.byStatus.menunggu).toBe(4);
  });
});
