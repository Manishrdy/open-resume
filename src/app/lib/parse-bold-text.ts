export interface TextSegment {
  text: string;
  bold: boolean;
}

// Matches <b>...</b> or <strong>...</strong> (case-insensitive, spanning newlines).
// The backreference \1 ensures the closing tag matches the opening tag.
const BOLD_TAG_REGEX = /<(b|strong)>([\s\S]*?)<\/\1>/gi;
const ORPHAN_TAG_REGEX = /<\/?(b|strong)>/gi;

/**
 * hasBoldTags reports whether a string contains any (possibly orphan) bold tag,
 * so callers can skip parsing for the common case of plain text.
 */
export const hasBoldTags = (text: string): boolean =>
  /<\/?(b|strong)>/i.test(text);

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
    .map((segment) =>
      segment.bold
        ? segment
        : { ...segment, text: segment.text.replace(ORPHAN_TAG_REGEX, "") }
    )
    .filter((segment) => segment.text.length > 0);
};
