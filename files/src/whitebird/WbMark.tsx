/** Знак: чайка в круге. Цвета задаёт whitebird.css по теме. */
export function WbMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`wb-mark ${className ?? ''}`} aria-hidden="true">
      <circle cx="32" cy="32" r="32" />
      <path d="M13 37 Q23 21 32 33 Q41 21 51 37" />
    </svg>
  );
}
