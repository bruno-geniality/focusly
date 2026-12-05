import { describe, expect, it } from "vitest";
import { greetingKey } from "@/lib/date/greeting";

describe("greetingKey", () => {
  const noonUtc = new Date("2026-12-05T12:00:00Z");
  it("uses the user's time zone", () => {
    expect(greetingKey(noonUtc, "UTC")).toBe("afternoon");
    expect(greetingKey(noonUtc, "America/Sao_Paulo")).toBe("morning"); // 09:00
    expect(greetingKey(noonUtc, "Asia/Tokyo")).toBe("evening"); // 21:00
  });
  it("falls back to UTC for an unknown zone", () => {
    expect(greetingKey(noonUtc, "Not/AZone")).toBe("afternoon");
  });
});
