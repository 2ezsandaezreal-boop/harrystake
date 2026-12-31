import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

// The masked ghoul avatar used for the favicon, nav and footer.
export const BrandMark = ({ className }: BrandMarkProps) => (
  <img
    src="/ghoul-logo.png"
    alt={`${BRAND.name} logo`}
    className={cn(
      "h-10 w-10 rounded-2xl object-cover ring-1 ring-white/15",
      className
    )}
  />
);

type WordmarkProps = {
  className?: string;
};

// "XHARRY" with the leading X picked out in brand silver.
export const Wordmark = ({ className }: WordmarkProps) => (
  <span
    className={cn(
      "font-display font-bold uppercase tracking-[0.08em] text-white",
      className
    )}
  >
    <span className="text-crimson-500">{BRAND.name.charAt(0)}</span>
    {BRAND.name.slice(1)}
  </span>
);
