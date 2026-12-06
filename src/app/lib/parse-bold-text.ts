export interface TextSegment {
  text: string;
  bold: boolean;
}

export type HtmlNode =
  | { type: "text"; text: string; bold: boolean }
  | { type: "br" };

// Matches <b>...</b> or <strong>...</strong> (case-insensitive, spanning newlines).
// The backreference \1 ensures the closing tag matches the opening tag.
const BOLD_TAG_REGEX = /<(b|strong)>([\s\S]*?)<\/\1>/gi;
const ORPHAN_TAG_REGEX = /<\/?(b|strong)>/gi;
const BR_SPLIT_REGEX = /(<br\s*\/?>)/gi;
const BR_EXACT_REGEX = /^<br\s*\/?>$/i;
const ANY_HTML_TAG_REGEX = /<\/?(b|strong)>|<br\s*\/?>/i;

/**
 * hasBoldTags reports whether a string contains any (possibly orphan) bold tag,
 * so callers can skip parsing for the common case of plain text.
 */
export const hasBoldTags = (text: string): boolean =>
  /<\/?(b|strong)>/i.test(text);

/**
 * hasHtmlTags reports whether a string contains any supported inline HTML tags
 * (<b>, <strong>, <br>), so callers can skip parsing for plain text.
 */
export const hasHtmlTags = (text: string): boolean =>
  ANY_HTML_TAG_REGEX.test(text);

/**
 * parseBoldText splits a string into segments marked bold or not, based on
 * inline <b>/<strong> tags. This lets users highlight keywords inside resume
 * text, e.g. "Built <b>scalable</b> systems".
 *
 * Any unmatched/orphan tags are stripped so they never render literally.
 */
export const parseBoldText = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  BOLD_TAG_REGEX.lastIndex = 0;
  while ((match = BOLD_TAG_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    segments.push({ text: match[2], bold: true });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), bold: false });
  }

  return segments
    .map((segment) => ({
      ...segment,
      text: segment.text.replace(ORPHAN_TAG_REGEX, ""),
    }))
    .filter((segment) => segment.text.length > 0);
};

/**
 * parseHtmlText parses inline <b>/<strong> and <br> tags into a flat sequence
 * of text and line-break nodes, preserving bold state across <br> tags inside
 * <b>...</b>.
 */
export const parseHtmlText = (text: string): HtmlNode[] => {
  const boldSegments = parseBoldText(text);
  const nodes: HtmlNode[] = [];

  for (const segment of boldSegments) {
    const parts = segment.text.split(BR_SPLIT_REGEX);
    for (const part of parts) {
      if (!part) continue;
      if (BR_EXACT_REGEX.test(part)) {
        nodes.push({ type: "br" });
      } else {
        nodes.push({ type: "text", text: part, bold: segment.bold });
      }
    }
  }

  return nodes;
};
