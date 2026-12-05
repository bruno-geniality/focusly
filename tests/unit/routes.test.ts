import { describe, expect, it } from "vitest";
import { isPublicAuthPath, safeNextPath } from "@/lib/routes";

describe("safeNextPath", () => {
  it("accepts same-site relative paths", () => {
    expect(safeNextPath("/tasks?status=todo")).toBe("/tasks?status=todo");
  });
  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "tasks", "", null, undefined])(
    "rejects %s",
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );
});

describe("isPublicAuthPath", () => {
  it("matches auth pages and their sub-paths only", () => {
    expect(isPublicAuthPath("/login")).toBe(true);
    expect(isPublicAuthPath("/signup")).toBe(true);
    expect(isPublicAuthPath("/loginx")).toBe(false);
    expect(isPublicAuthPath("/dashboard")).toBe(false);
  });
});
