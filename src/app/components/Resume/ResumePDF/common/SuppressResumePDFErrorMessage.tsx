"use client";

/**
 * Suppress ResumePDF development errors.
 * See ResumePDF doc string for context.
 */
if (typeof window !== "undefined" && window.location.hostname === "localhost") {
  const consoleError = console.error;
  const SUPPRESSED_WARNINGS = ["DOCUMENT", "PAGE", "TEXT", "VIEW"];
  console.error = function filterWarnings(msg, ...args) {
    // Only the react-pdf casing warnings pass the element name as a string in
    // args[0]. Guard against non-string args (e.g. an Error object passed to
    // console.error) so this override never throws and swallows real errors.
    const firstArg = args[0];
    const isSuppressedWarning =
      typeof firstArg === "string" &&
      SUPPRESSED_WARNINGS.some((entry) => firstArg.includes(entry));
    if (!isSuppressedWarning) {
      consoleError(msg, ...args);
    }
  };
}

export const SuppressResumePDFErrorMessage = () => {
  return <></>;
};
