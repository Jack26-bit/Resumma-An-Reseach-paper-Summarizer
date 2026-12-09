import type { ApiError } from "@/lib/types";

export interface ErrorPresentation {
  title: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

/**
 * Maps structured `ApiError` codes to calm, plain-language Folio copy with a clear next step.
 */
export function describeApiError(
  error: ApiError,
  options: { alreadyUploaded?: boolean; loginNext?: string } = {},
): ErrorPresentation {
  const { alreadyUploaded = false, loginNext = "/new" } = options;

  switch (error.code) {
    case "RATE_LIMITED":
      return {
        title: "Rate limit reached",
        message: alreadyUploaded
          ? "Wait a minute before trying again—the free Gemini quota is temporarily full. Your uploaded PDF is saved, so retrying skips the upload."
          : "Wait a minute and try again—the free Gemini quota is temporarily full.",
      };

    case "TOO_LARGE":
      return {
        title: "File exceeds 10\u00A0MB",
        message:
          "PDFs must be 10\u00A0MB or smaller. Compress the file or split out appendices, then choose the smaller PDF.",
      };

    case "NO_TEXT":
      return {
        title: "No text layer found",
        message:
          "This looks like a scanned PDF without selectable text. Run OCR on the file first, or upload a text-based PDF.",
      };

    case "UNAUTHORIZED":
      return {
        title: "Sign in required",
        message: "Your reading session has expired. Sign in again to continue.",
        actionHref: `/login?next=${encodeURIComponent(loginNext)}`,
        actionLabel: "Sign in",
      };

    case "NOT_FOUND":
      return {
        title: "Paper not found",
        message:
          "The uploaded PDF could not be found. Choose the file again to re-upload.",
      };

    case "BAD_INPUT":
      return {
        title: "Could not process request",
        message:
          error.message ||
          "Check that the selected file is a valid PDF and try again.",
      };

    case "AI_FAILED":
    default:
      return {
        title: "Summary could not be completed",
        message: alreadyUploaded
          ? `${error.message} Your uploaded PDF is already saved, so you can retry without re-uploading.`
          : error.message ||
            "The AI service could not process this paper. Please try again.",
      };
  }
}
