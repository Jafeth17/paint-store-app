import { useEffect, useMemo, useState } from 'react';
import Button from './Button';
import { formatoLempiras } from '../../utils/formatoMoneda';

export default function PaymentModal({
  open,
  total = 0,
  loading = false,
  title = 'Cobro',
  confirmText = 'Confirmar pago',
  onClose,
  onConfirm,
}) {
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [montoRecibido, setMontoRecibido] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setMetodoPago('efectivo');
    setMontoRecibido('');
    setError('');
  }, [open]);

  const vuelto = useMemo(() => {
    if (metodoPago !== 'efectivo') return 0;
    const mr = parseFloat(montoRecibido);
    if (Number.isNaN(mr)) return 0;
    return Math.max(0, mr - Number(total || 0));
  }, [metodoPago, montoRecibido, total]);

  if (!open) return null;

  const confirmar = () => {
    setError('');
    const totalNum = Number(total || 0);
    if (metodoPago === 'efectivo') {
      const mr = parseFloat(montoRecibido);
      if (Number.isNaN(mr) || mr < totalNum) {
        setError('Monto recibido inválido (debe ser mayor o igual al total).');
        return;
      }
      onConfirm?.({ metodo_pago: 'efectivo', monto_pagado: mr });
      return;
    }
    onConfirm?.({ metodo_pago: 'tarjeta', monto_pagado: totalNum });
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && !loading && onClose?.()}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-600">
              Total: <span className="font-semibold">{formatoLempiras(total)}</span>
            </p>
          </div>
          <Button variant="ghost" type="button" onClick={() => !loading && onClose?.()}>
            x
          </Button>
        </div>

        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Metodo de pago</label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={metodoPago === 'efectivo' ? 'primary' : 'secondary'}
                onClick={() => setMetodoPago('efectivo')}
                disabled={loading}
                className="flex-1"
              >
                Efectivo
              </Button>
              <Button
                type="button"
                variant={metodoPago === 'tarjeta' ? 'primary' : 'secondary'}
                onClick={() => setMetodoPago('tarjeta')}
                disabled={loading}
                className="flex-1"
              >
                Tarjeta
              </Button>
            </div>
          </div>

          {metodoPago === 'efectivo' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Monto recibido</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={montoRecibido}
                  onChange={(e) => setMontoRecibido(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="0.00"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vuelto</label>
                <div className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-sm text-right">
                  {formatoLempiras(vuelto)}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button variant="primary" type="button" onClick={confirmar} disabled={loading}>
              {loading ? 'Procesando...' : confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

