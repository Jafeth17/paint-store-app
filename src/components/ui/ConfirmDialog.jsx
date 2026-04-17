/**
 * Modal de confirmación que reemplaza window.confirm.
 * Consistente con el diseño del sistema (rounded-xl, shadow-xl, etc.)
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirmar',
  message,
  confirmText = 'Aceptar',
  cancelText = 'Cancelar',
  variant = 'default',
  loading = false,
}) {
  if (!open) return null;

  const isDanger = variant === 'danger';
  const confirmClass = isDanger
    ? 'bg-red-600 hover:bg-red-700 text-white'
    : 'bg-sky-600 hover:bg-sky-700 text-white';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 transition disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              if (loading) return;
              onConfirm?.();
              onClose?.();
            }}
            disabled={loading}
            className={`px-4 py-2 rounded-lg font-medium transition disabled:opacity-50 ${confirmClass}`}
          >
            {loading ? 'Procesando…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
