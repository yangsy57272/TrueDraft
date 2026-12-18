import { brand } from "@/config/brand";

/** Brand mark + wordmark. Configure in src/config/brand.ts. */
export function Logo({ className = "", name = brand.name }: { className?: string; name?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {brand.logoSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoSrc} alt="" width={28} height={28} className="h-7 w-7" />
      ) : (
        <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className="shrink-0">
          <defs><linearGradient id="tdlogo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f46e5" /><stop offset="1" stopColor="#be185d" /></linearGradient></defs>
          <rect x="3" y="2" width="24" height="28" rx="4" fill="#ffffff" stroke="url(#tdlogo)" strokeWidth="2.2" />
          <path d="M8 10h14M8 15h14M8 20h9" stroke="#a5b4fc" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M20.5 25.5l7-7 2 2-7 7-2.8.8z" fill="#e11d48" />
        </svg>
      )}
      <span className="font-serif text-xl font-semibold tracking-tight text-ink">{name}</span>
    </span>
  );
}
