"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  LETTER_HEIGHT_PX,
  LETTER_WIDTH_PX,
} from "lib/constants";
import dynamic from "next/dynamic";
import { getAllFontFamiliesToLoad } from "components/fonts/lib";

const getFontFaces = () => {
  const allFontFamilies = getAllFontFamiliesToLoad();
  return allFontFamilies
    .map(
      (font) =>
        `@font-face {font-family: "${font}"; src: url("/fonts/${font}-Regular.ttf");}
         @font-face {font-family: "${font}"; src: url("/fonts/${font}-Bold.ttf"); font-weight: bold;}`
    )
    .join("");
};

// Visual gutter (in screen px) drawn between page sheets in the preview.
const PAGE_GUTTER_PX = 24;
// Safety cap so a pathological measurement can never render thousands of sheets.
const MAX_PAGES = 50;

/**
 * ResumeIframe (now a Div) displays the resume content as one or more page
 * sheets, mirroring how @react-pdf paginates the downloaded PDF.
 *
 * The content is laid out once at its natural height. We measure that height,
 * derive the page count, and render that many page-sized white sheets. Each
 * sheet clips to a single page and shows its vertical slice of the content
 * (offset by `pageIndex * pageHeight`), so a long resume appears as discrete
 * pages with gutters between them instead of one endless sheet.
 */
const ResumeIframe = ({
  documentSize,
  scale,
  children,
  enablePDFViewer = false,
}: {
  documentSize: string;
  scale: number;
  children: React.ReactNode;
  enablePDFViewer?: boolean;
}) => {
  const isA4 = documentSize === "A4";
  const fontFaces = useMemo(() => getFontFaces(), []);

  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  const width = isA4 ? A4_WIDTH_PX : LETTER_WIDTH_PX;
  const height = isA4 ? A4_HEIGHT_PX : LETTER_HEIGHT_PX;

  // Measure the natural (unscaled) content height and keep it in sync as the
  // resume is edited or fonts finish loading. offsetHeight is unaffected by the
  // CSS scale transform, so this stays accurate at any zoom level.
  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const measure = () => setContentHeight(node.scrollHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [children, height]);

  const pageCount = Math.min(
    MAX_PAGES,
    Math.max(1, Math.ceil((contentHeight - 1) / height) || 1)
  );

  if (enablePDFViewer) {
    return (
      <DynamicPDFViewer className="h-full w-full">
        {children as any}
      </DynamicPDFViewer>
    );
  }

  return (
    <div style={{ maxWidth: `${width * scale}px` }}>
      <style>{fontFaces}</style>
      <div
        className="flex flex-col items-center"
        style={{ gap: `${PAGE_GUTTER_PX}px` }}
      >
        {Array.from({ length: pageCount }).map((_, pageIndex) => (
          <div
            key={pageIndex}
            className="origin-top-left overflow-hidden bg-white shadow-lg"
            style={{
              width: `${width * scale}px`,
              height: `${height * scale}px`,
            }}
          >
            <div
              style={{
                width: `${width}px`,
                height: `${height}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              {/* The full content lives in every sheet; we shift it up by one
                  page per sheet and let the parent's overflow:hidden clip it to
                  the current page. The first sheet carries the measurement ref. */}
              <div
                ref={pageIndex === 0 ? contentRef : undefined}
                style={{ transform: `translateY(${-pageIndex * height}px)` }}
              >
                {children}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ResumeIframeCSR = dynamic(() => Promise.resolve(ResumeIframe), {
  ssr: false,
});

const DynamicPDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((module) => module.PDFViewer),
  {
    ssr: false,
  }
);
