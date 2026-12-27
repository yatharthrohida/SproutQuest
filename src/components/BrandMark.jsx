export default function BrandMark({ size = 42, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      role="img"
      aria-label="SproutQuest"
    >
      <rect x="1" y="1" width="46" height="46" rx="16" fill="var(--sq-wine)" />
      <rect x="1.5" y="1.5" width="45" height="45" rx="15.5" stroke="var(--sq-gold)" strokeOpacity=".65" />
      <path d="M24 36V21" stroke="var(--sq-muted)" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M23.8 25.5C14.5 25.5 11.5 18.7 13 12.5C21.1 12.4 25.6 18.1 23.8 25.5Z" fill="var(--sq-muted)" />
      <path d="M24 22.5C24 13.8 30.3 9.2 37 10.4C37.4 17.8 32.2 23.1 24 22.5Z" fill="var(--sq-surface-subtle)" />
      <path d="M24 30C17.8 30 15.4 34 16.1 37.1C21.4 37.3 24.7 34.5 24 30Z" fill="var(--sq-muted)" />
      <circle cx="34.5" cy="30.5" r="2" fill="var(--sq-muted)" />
      <path d="M34.5 25.8V27M34.5 34V35.2M29.8 30.5H31M38 30.5H39.2" stroke="var(--sq-muted)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
