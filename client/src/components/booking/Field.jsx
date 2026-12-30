export const inputClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-line bg-page px-3 py-2 text-sm text-ink outline-none transition focus:border-accent";

export const Field = ({ label, error, children, className = "" }) => (
  <label className={`block text-sm ${className}`}>
    {label}
    {children}
    {error && <span className="mt-1.5 block text-xs text-red-400">{error}</span>}
  </label>
);
