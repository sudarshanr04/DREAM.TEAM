export function BrandLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bl-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--crimson)" />
        </linearGradient>
      </defs>
      <path d="M20 2 L36 10 V22 C36 30 28 36 20 38 C12 36 4 30 4 22 V10 Z" fill="url(#bl-g)" />
      <path d="M13 14 L20 11 L27 14 L24 26 L20 24 L16 26 Z" fill="var(--gold)" opacity="0.95" />
      <circle cx="20" cy="18" r="2.4" fill="var(--background)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <div className="flex items-center gap-2">
      <BrandLogo className="h-8 w-8" />
      <div className="leading-none">
        <div className="font-display text-xl tracking-wide">IPL/STUDIO</div>
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">build your franchise</div>
      </div>
    </div>
  );
}
