/** The Timeline nav icon: record glyphs on a line, echoing Figure 1. Follows currentColor. */
export function TimelineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M2.5 15.5h19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="5.5" cy="15.5" r="2.6" fill="currentColor" />
      <rect x="9.6" y="13.1" width="4.8" height="4.8" rx="0.8" fill="currentColor" />
      <path d="M18.5 12.6l2.9 5.1h-5.8z" fill="currentColor" />
      <path d="M5.5 11.6C7 6.5 10.6 6.5 12 11.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1.8 2.2" />
    </svg>
  )
}
