// Savi's flower: used as the course brand mark.
export function RoseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 100" fill="none" className={className} aria-hidden>
      <path
        d="M32 6c9 0 18 6 18 17 0 10-8 17-18 17S14 33 14 23C14 12 23 6 32 6Z"
        fill="currentColor"
        opacity=".9"
      />
      <path
        d="M32 13c5 0 9 3.6 9 9 0 4.8-3.8 8-9 8s-8.5-3.4-8.5-7.6c0-3.4 2.6-5.6 5.6-5.6 2.6 0 4.4 1.8 4.4 4"
        stroke="#0e0e10"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity=".55"
      />
      <path d="M14.5 26c2 7 8 12.5 17.5 13.5" stroke="#0e0e10" strokeWidth="2.2" strokeLinecap="round" opacity=".4" />
      <path d="M32 40v54" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 66c-9 0-15-5-17-12 8-1 15 3 17 12Z" fill="currentColor" opacity=".75" />
      <path d="M32 78c8 0 13.5-4.5 15.5-11-7.5-.8-13.5 3-15.5 11Z" fill="currentColor" opacity=".6" />
    </svg>
  );
}
