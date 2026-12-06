import {
  hasBoldTags,
  hasHtmlTags,
  parseBoldText,
  parseHtmlText,
} from "lib/parse-bold-text";

describe("hasBoldTags & hasHtmlTags", () => {
  it("detects bold and br tags case-insensitively", () => {
    expect(hasBoldTags("plain text")).toBe(false);
    expect(hasBoldTags("<b>bold</b>")).toBe(true);
    expect(hasBoldTags("<STRONG>strong</STRONG>")).toBe(true);
    expect(hasBoldTags("line1<br>line2")).toBe(false);

    expect(hasHtmlTags("plain text")).toBe(false);
    expect(hasHtmlTags("<b>bold</b>")).toBe(true);
    expect(hasHtmlTags("<strong>strong</strong>")).toBe(true);
    expect(hasHtmlTags("line1<br>line2")).toBe(true);
    expect(hasHtmlTags("line1<br/>line2")).toBe(true);
    expect(hasHtmlTags("line1<BR />line2")).toBe(true);
    expect(hasHtmlTags("<brand>not a br tag</brand>")).toBe(false);
  });
});

describe("parseBoldText", () => {
  it("splits text into bold and normal segments and strips orphan tags", () => {
    expect(parseBoldText("Built <b>scalable</b> systems")).toEqual([
      { text: "Built ", bold: false },
      { text: "scalable", bold: true },
      { text: " systems", bold: false },
    ]);

    expect(parseBoldText("<b>unclosed bold")).toEqual([
      { text: "unclosed bold", bold: false },
    ]);

    expect(parseBoldText("<b></b>")).toEqual([]);
  });
});

describe("parseHtmlText", () => {
  it("handles <br>, <br/>, and <br /> tags", () => {
    expect(parseHtmlText("Line 1<br>Line 2<br/>Line 3<BR />Line 4")).toEqual([
      { type: "text", text: "Line 1", bold: false },
      { type: "br" },
      { type: "text", text: "Line 2", bold: false },
      { type: "br" },
      { type: "text", text: "Line 3", bold: false },
      { type: "br" },
      { type: "text", text: "Line 4", bold: false },
    ]);
  });

  it("handles consecutive, leading, and trailing <br> tags", () => {
    expect(parseHtmlText("<br>Line 1<br><br>Line 3<br>")).toEqual([
      { type: "br" },
      { type: "text", text: "Line 1", bold: false },
      { type: "br" },
      { type: "br" },
      { type: "text", text: "Line 3", bold: false },
      { type: "br" },
    ]);
  });

  it("preserves bold formatting across <br> tags inside <b>...</b>", () => {
    expect(parseHtmlText("<b>Bold 1<br>Bold 2</b> and normal")).toEqual([
      { type: "text", text: "Bold 1", bold: true },
      { type: "br" },
      { type: "text", text: "Bold 2", bold: true },
      { type: "text", text: " and normal", bold: false },
    ]);
  });

  it("handles bold and br combinations", () => {
    expect(parseHtmlText("<b>Header</b><br>Detail <strong>here</strong>")).toEqual([
      { type: "text", text: "Header", bold: true },
      { type: "br" },
      { type: "text", text: "Detail ", bold: false },
      { type: "text", text: "here", bold: true },
    ]);
  });
});
