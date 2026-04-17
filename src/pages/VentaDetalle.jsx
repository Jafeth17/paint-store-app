import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerPorId } from '../api/ventas';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { formatoLempiras } from '../utils/formatoMoneda';

export default function VentaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [venta, setVenta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerPorId(id)
      .then(setVenta)
      .catch((err) => {
        setError(err.message);
        setVenta(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error && !venta) {
    return (
      <div className="space-y-4">
        <Button variant="secondary" onClick={() => navigate('/ventas')}>
          ← Volver a ventas
        </Button>
        <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      </div>
    );
  }

  const items = venta?.DetalleVentas || venta?.detalleVentas || [];

  return (
    <div className="space-y-6">
      <Button variant="secondary" onClick={() => navigate('/ventas')}>
        ← Volver a ventas
      </Button>

      <Card title={`Venta #${venta?.id}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <p className="text-xs text-slate-500 uppercase">Cliente</p>
            <p className="font-medium">{venta?.Cliente?.nombre ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Sucursal</p>
            <p className="font-medium">{venta?.Sucursal?.nombre ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Fecha</p>
            <p className="font-medium">{venta?.fecha ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Empleado</p>
            <p className="font-medium">{venta?.Empleado?.nombre ?? '-'}</p>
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
            Total: {formatoLempiras(venta?.total)}
          </p>
        </div>
      </Card>
    </div>
  );
}
