import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="size-[70%] fill-primary-foreground">
        <rect x="15" y="26" width="6" height="12" rx="3" />
        <rect x="25" y="18" width="6" height="28" rx="3" />
        <rect x="35" y="12" width="6" height="40" rx="3" />
        <rect x="45" y="22" width="6" height="20" rx="3" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">
        Gig<span className="text-gradient-primary">Connect</span>
      </span>
    </span>
  );
}
