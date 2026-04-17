import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerPorId } from '../api/cotizaciones';
import { convertirAVenta } from '../api/cotizaciones';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import PaymentModal from '../components/ui/PaymentModal';
import { formatoLempiras } from '../utils/formatoMoneda';

export default function CotizacionDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cotizacion, setCotizacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [convirtiendo, setConvirtiendo] = useState(false);
  const [modalPago, setModalPago] = useState(false);

  useEffect(() => {
    obtenerPorId(id)
      .then(setCotizacion)
      .catch((err) => {
        setError(err.message);
        setCotizacion(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const ejecutarConvertir = (pago) => {
    setConvirtiendo(true);
    setError('');
    setSuccess('');
    convertirAVenta(id, {
      metodo_pago: pago?.metodo_pago ?? 'efectivo',
      monto_pagado: pago?.monto_pagado ?? Number(cotizacion?.total || 0),
    })
      .then((venta) => {
        setSuccess('Cotización convertida y pago registrado.');
        navigate(`/ventas/${venta.id}`);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setConvirtiendo(false));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error && !cotizacion) {
    return (
      <div className="space-y-4">
        <Button variant="secondary" onClick={() => navigate('/cotizaciones')}>
          ← Volver a cotizaciones
        </Button>
        <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      </div>
    );
  }

  const items = cotizacion?.DetalleCotizacions || cotizacion?.detalleCotizacions || [];
  const total = Number(cotizacion?.total) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={() => navigate('/cotizaciones')}>
          ← Volver
        </Button>
        {cotizacion?.estado === 'borrador' && (
          <Button
            onClick={() => {
              setModalPago(true);
            }}
            disabled={convirtiendo}
          >
            {convirtiendo ? 'Convirtiendo…' : 'Cobrar y convertir'}
          </Button>
        )}
      </div>

      {success && (
        <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          {success}
        </div>
      )}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <Card title={`Cotización #${cotizacion?.id}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <p className="text-xs text-slate-500 uppercase">Cliente</p>
            <p className="font-medium">{cotizacion?.Cliente?.nombre ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Sucursal</p>
            <p className="font-medium">{cotizacion?.Sucursal?.nombre ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Fecha</p>
            <p className="font-medium">{cotizacion?.fecha ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Estado</p>
            <p className="font-medium">{cotizacion?.estado ?? '-'}</p>
          </div>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Producto</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">Cantidad</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">P. unit.</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((it) => {
                const prod = it.Producto || it.producto;
                const cant = Number(it.cantidad);
                const precio = Number(it.precio_unitario) || 0;
                const subtotal = cant * precio;
                return (
                  <tr key={it.id}>
                    <td className="px-4 py-2 text-sm">{prod?.nombre ?? `Producto ${it.producto_id}`}</td>
                    <td className="px-4 py-2 text-sm text-right">{cant}</td>
                    <td className="px-4 py-2 text-sm text-right">{formatoLempiras(precio)}</td>
                    <td className="px-4 py-2 text-sm text-right">{formatoLempiras(subtotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex justify-end">
          <p className="text-lg font-semibold text-slate-800">
            Total: {formatoLempiras(cotizacion?.total)}
          </p>
        </div>
      </Card>

      <PaymentModal
        open={modalPago}
        total={total}
        loading={convirtiendo}
        title="Cobro de cotización"
        confirmText="Confirmar cobro y convertir"
        onClose={() => setModalPago(false)}
        onConfirm={ejecutarConvertir}
      />
    </div>
  );
}
