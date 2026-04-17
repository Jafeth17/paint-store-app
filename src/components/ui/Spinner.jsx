export default function Spinner({ className = '' }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-slate-200 border-t-sky-500 ${className}`}
      role="status"
      aria-label="Cargando"
    />
  );
}
