import { brand } from "@/config/brand";

/** The desktop icon doubles as the application wordmark. */
export function Logo({ className = "", name = brand.name }: { className?: string; name?: string }) {
  const icon = name === "CollegeAtlas" ? "collegeatlas" : "truedraft";
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={brand.logoSrc ?? `/brand/${icon}.png`} alt="" width={32} height={32} className="size-8 shrink-0 rounded-lg" />
      <span className="whitespace-nowrap font-serif text-xl font-semibold tracking-tight text-ink">{name}</span>
    </span>
  );
}
