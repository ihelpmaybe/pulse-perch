import { describe, expect, it, vi } from "vitest";
import { handleTablistKey } from "./tablistKeys";

describe("handleTablistKey", () => {
  it("moves right and wraps", () => {
    const set = vi.fn();
    const e = { key: "ArrowRight", preventDefault: vi.fn() };
    handleTablistKey(e, ["a", "b", "c"] as const, "c", set);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(set).toHaveBeenCalledWith("a");
  });

  it("Home jumps to first", () => {
    const set = vi.fn();
    handleTablistKey(
      { key: "Home", preventDefault: vi.fn() },
      ["a", "b"] as const,
      "b",
      set,
    );
    expect(set).toHaveBeenCalledWith("a");
  });
});
