/** Formats byte counts using a non-breaking space before the unit. */
export function formatPdfSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}\u00A0B`;
  }
  if (bytes < 1024 * 100) {
    return `${Math.max(1, Math.round(bytes / 1024))}\u00A0KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)}\u00A0MB`;
}

/** Formats elapsed seconds as MM:SS for the progress timer. */
export function formatElapsedTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
