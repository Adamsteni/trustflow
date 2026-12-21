export function TrustFlowMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="14" fill="#103b42" />
      <path d="M9 13.5h30l-5.5 7H25l-5.5 7v-7H9z" fill="#73f0cc" />
      <path d="M19.5 27.5 25 20.5h10l-5.5 7H25l-5.5 7z" fill="#29b9ae" />
      <path d="m19.5 34.5 5.5-7h5.5l-5.5 7z" fill="#62d9e3" />
    </svg>
  );
}
