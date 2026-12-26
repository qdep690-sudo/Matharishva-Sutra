export function BrandLogo({
  shortCode = 'MS',
}: {
  shortCode?: string;
}) {
  return (
    <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E6DEC9]/80 bg-[#F8F3E8] shadow-sm">
      <img
        src="/logo.png"
        alt="Matharishva Sutra logo"
        className="h-full w-full rounded-full object-contain"
      />
      <span className="sr-only">{shortCode}</span>
    </span>
  );
}
