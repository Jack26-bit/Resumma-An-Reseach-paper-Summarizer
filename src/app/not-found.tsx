import Link from "next/link";
import { Rule, buttonClassName } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(4.5rem,12vw,8rem)] leading-none tracking-[-0.01em] text-ink">
        404
      </h1>
      <Rule variant="ornament" className="max-w-xs" />
      <p className="t-reading text-ink">This page is not in the catalogue.</p>
      <div>
        <Link
          href="/library"
          className={buttonClassName({ variant: "secondary" })}
        >
          <span>Return to library</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
