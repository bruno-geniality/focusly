import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ptBR from "../../messages/pt-BR.json";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object"
      ? keys(v as Record<string, unknown>, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
}

describe("translations", () => {
  it("pt-BR and en define exactly the same keys", () => {
    expect(keys(ptBR).sort()).toEqual(keys(en).sort());
  });

  it("no translation is empty", () => {
    for (const dict of [en, ptBR]) {
      const flat = keys(dict);
      for (const key of flat) {
        const value = key.split(".").reduce<unknown>(
          (acc, part) => (acc as Record<string, unknown>)[part],
          dict,
        );
        expect(String(value).trim(), key).not.toBe("");
      }
    }
  });
});
