/**
 * Loading state: a single hairline that draws and undraws, like a pen
 * hesitating on paper. (The animated isotipo signature was retired in the
 * Maison rebrand, nov 2026.)
 */
export function SignatureLoader({ className = "", label = "Loading" }: { className?: string; label?: string }) {
  return (
    <span role="status" className={`inline-flex flex-col items-center gap-4 ${className}`}>
      <span aria-hidden className="loader-line" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
