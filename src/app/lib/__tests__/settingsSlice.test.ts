import settingsReducer, {
  changeSettings,
  DEFAULT_LINE_HEIGHT,
  initialSettings,
  resolveLineHeight,
} from "lib/redux/settingsSlice";

describe("settingsSlice lineHeight", () => {
  it("initializes lineHeight to DEFAULT_LINE_HEIGHT", () => {
    expect(initialSettings.lineHeight).toBe(DEFAULT_LINE_HEIGHT);
  });

  it("updates lineHeight via changeSettings", () => {
    const next = settingsReducer(
      initialSettings,
      changeSettings({ field: "lineHeight", value: "1.5" })
    );
    expect(next.lineHeight).toBe("1.5");
  });
});

describe("resolveLineHeight", () => {
  it("parses valid line height multipliers", () => {
    expect(resolveLineHeight("1.0")).toBe(1);
    expect(resolveLineHeight("1.15")).toBe(1.15);
    expect(resolveLineHeight("1.5")).toBe(1.5);
    expect(resolveLineHeight("2.0")).toBe(2);
    expect(resolveLineHeight(" 1.25 ")).toBe(1.25);
  });

  it("falls back to DEFAULT_LINE_HEIGHT when empty or invalid", () => {
    const fallback = Number(DEFAULT_LINE_HEIGHT);
    expect(resolveLineHeight(undefined)).toBe(fallback);
    expect(resolveLineHeight("")).toBe(fallback);
    expect(resolveLineHeight("   ")).toBe(fallback);
    expect(resolveLineHeight("abc")).toBe(fallback);
    expect(resolveLineHeight("0")).toBe(fallback);
    expect(resolveLineHeight("-1.5")).toBe(fallback);
    expect(resolveLineHeight("0.2")).toBe(fallback);
    expect(resolveLineHeight("15")).toBe(fallback);
  });
});
