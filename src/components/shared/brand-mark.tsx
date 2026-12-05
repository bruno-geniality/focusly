import { cn } from "@/lib/utils";

/** Focusly logomark: a target ring, drawn inline so it themes with currentColor. */
export function BrandMark({ className, label }: { className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg
        viewBox="0 0 24 24"
        className="size-6 shrink-0 text-primary"
        aria-hidden
        fill="none"
      >
        <rect width="24" height="24" rx="6" fill="currentColor" />
        <circle cx="12" cy="12" r="6" stroke="white" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="white" />
      </svg>
      {label ? <span>{label}</span> : null}
    </span>
  );
}
