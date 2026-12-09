export interface EyebrowProps {
  /** Section number or mark, e.g. "01" or "§ 01". */
  index?: string | number;
  label: string;
  className?: string;
}

function formatIndex(index: string | number): string {
  const raw = String(index).trim();
  return raw.startsWith("§") ? raw : `§ ${raw}`;
}

export function Eyebrow({ index, label, className = "" }: EyebrowProps) {
  return (
    <div className={`flex items-baseline gap-3 ${className}`}>
      {index !== undefined ? (
        <span className="t-mono text-graphite">{formatIndex(index)}</span>
      ) : null}
      <span className="t-label text-ink">{label}</span>
    </div>
  );
}
