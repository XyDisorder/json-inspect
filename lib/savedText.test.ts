import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSavedText, savedInspectorText, savedLeftText, savedRightText, savedTheme } from "@/lib/savedText";

describe("saved text", () => {
  let stored: Map<string, string>;

  beforeEach(() => {
    stored = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => void stored.set(key, value),
      removeItem: (key: string) => void stored.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the storage keys existing users already have", () => {
    savedInspectorText.write("1");
    savedLeftText.write("2");
    savedRightText.write("3");
    savedTheme.write("light");
    expect(Object.fromEntries(stored)).toEqual({
      "fieldlens-inspector-json": "1",
      "fieldlens-compare-left-json": "2",
      "fieldlens-compare-right-json": "3",
      theme: "light",
    });
  });

  it("reads earlier input without rewriting it, valid or not", () => {
    stored.set("k", '{"a": ');
    expect(createSavedText("k").read()).toBe('{"a": ');
    expect(stored.get("k")).toBe('{"a": ');
  });

  it("tells an emptied field from one never saved", () => {
    const saved = createSavedText("k");
    expect(saved.read()).toBeNull();
    saved.write("x");
    saved.write("");
    expect(saved.read()).toBe("");
    expect(stored.has("k")).toBe(false);
  });

  it("ignores changes from another tab until the tool is left", () => {
    const saved = createSavedText("k");
    const leave = saved.subscribe(() => {});
    saved.write("mine");
    stored.set("k", "other tab");
    expect(saved.read()).toBe("mine");
    leave();
    expect(saved.read()).toBe("other tab");
  });

  it("notifies until unsubscribed", () => {
    const saved = createSavedText("k");
    const listener = vi.fn();
    const unsubscribe = saved.subscribe(listener);
    saved.write("a");
    unsubscribe();
    saved.write("b");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("still works when storage is blocked or full", () => {
    const fail = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail, removeItem: fail });
    const saved = createSavedText("k");
    expect(saved.read()).toBeNull();
    saved.write("typed");
    expect(saved.read()).toBe("typed");
  });
});
