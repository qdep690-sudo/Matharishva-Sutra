export function BrandLogo({
  shortCode = 'AHL',
  className = 'h-10 w-10',
}: {
  shortCode?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-[14px] bg-night text-cream ring-1 ring-amber/40 shadow-sm ${className}`}
    >
      <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="16" stroke="#FFB547" strokeOpacity="0.65" strokeWidth="1.4" />
        <path
          d="M20 7C16.5 12 15 16.5 20 22C25 16.5 23.5 12 20 7Z"
          fill="#FFB547"
          fillOpacity="0.95"
        />
        <path
          d="M10 19C14.5 18 17.5 19.5 20 23.5C15.5 24.5 12 23 10 19Z"
          fill="#F4EDE0"
          fillOpacity="0.92"
        />
        <path
          d="M30 19C25.5 18 22.5 19.5 20 23.5C24.5 24.5 28 23 30 19Z"
          fill="#F4EDE0"
          fillOpacity="0.92"
        />
        <path d="M20 24V32" stroke="#C8643B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{shortCode}</span>
    </div>
  );
}
