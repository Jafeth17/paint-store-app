import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerPorId, recibir, actualizarEstado, exportarPdf } from '../api/pedidosCompra';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { formatoLempiras } from '../utils/formatoMoneda';

export default function PedidoCompraDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalRecibir, setModalRecibir] = useState(false);
  const [itemsRecibir, setItemsRecibir] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [confirmEnviado, setConfirmEnviado] = useState(null);
  const [exportandoPdf, setExportandoPdf] = useState(false);

  const cargar = () => {
    if (!id) return;
    setLoading(true);
    obtenerPorId(id)
      .then((p) => {
        setPedido(p);
        setItemsRecibir(
          (p.DetallePedidoCompra || []).map((d) => ({
            detalle_id: d.id,
            cantidad_recibida: Math.max(0, Number(d.cantidad_solicitada) - Number(d.cantidad_recibida)),
            costo_unitario: d.precio_unitario,
          }))
        );
      })
      .catch((err) => {
        setError(err.message);
        setPedido(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [id]);

  const abrirRecibir = () => {
    setItemsRecibir(
      (pedido?.DetallePedidoCompra || []).map((d) => ({
        detalle_id: d.id,
        cantidad_recibida: Math.max(0, Number(d.cantidad_solicitada) - Number(d.cantidad_recibida)),
        costo_unitario: d.precio_unitario,
      }))
    );
    setModalRecibir(true);
  };

  const actualizarCantidadRecibir = (detalleId, val) => {
    const n = parseFloat(val);
    setItemsRecibir((prev) =>
      prev.map((i) =>
        i.detalle_id === detalleId
          ? { ...i, cantidad_recibida: Number.isNaN(n) ? 0 : Math.max(0, n) }
          : i
      )
    );
  };

  const actualizarCosto = (detalleId, val) => {
    const n = parseFloat(val);
    setItemsRecibir((prev) =>
      prev.map((i) =>
        i.detalle_id === detalleId
          ? { ...i, costo_unitario: Number.isNaN(n) ? undefined : n }
          : i
      )
    );
  };

  const enviarRecibir = (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    recibir(parseInt(id, 10), { items: itemsRecibir })
      .then(() => {
        setModalRecibir(false);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const handleExportarPdf = () => {
    setExportandoPdf(true);
    setError('');
    exportarPdf(parseInt(id, 10))
      .catch((err) => setError(err.message || 'Error al exportar PDF'))
      .finally(() => setExportandoPdf(false));
  };

  const handleMarcarEnviado = () => {
    setConfirmEnviado(null);
    setGuardando(true);
    setError('');
    actualizarEstado(parseInt(id, 10), 'enviado')
      .then(cargar)
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const puedeRecibir = pedido && pedido.estado !== 'recibido' && (pedido.DetallePedidoCompra || []).some((d) => Number(d.cantidad_recibida) < Number(d.cantidad_solicitada));
  const puedeEnviar = pedido && pedido.estado === 'borrador';

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }
  if (!pedido) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Pedido no encontrado</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/pedidos-compra')}>
          Volver
        </Button>
      </div>
    );
  }

  const detalles = pedido.DetallePedidoCompra || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/pedidos-compra')}>
          ← Volver
        </Button>
      </div>
      <Card title={`Pedido #${pedido.id}`}>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <span className="text-slate-500 text-sm">Proveedor:</span>
            <p className="font-medium">{pedido.Proveedor?.nombre}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Sucursal:</span>
            <p className="font-medium">{pedido.Sucursal?.nombre}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Fecha:</span>
            <p className="font-medium">{pedido.fecha}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Estado:</span>
            <p>
              <span
                className={`inline-flex px-2 py-1 rounded text-sm font-medium ${
                  pedido.estado === 'recibido' ? 'bg-emerald-100 text-emerald-800' : pedido.estado === 'parcial' ? 'bg-amber-100 text-amber-800' : pedido.estado === 'enviado' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {pedido.estado}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            variant="secondary"
            onClick={handleExportarPdf}
            disabled={exportandoPdf}
          >
            {exportandoPdf ? 'Exportando…' : 'Exportar PDF'}
          </Button>
          {puedeEnviar && (
            <Button
              variant="secondary"
              onClick={() => setConfirmEnviado({ msg: '¿Marcar pedido como enviado?' })}
              disabled={guardando}
            >
              Marcar enviado
            </Button>
          )}
          {puedeRecibir && (
            <Button variant="primary" onClick={abrirRecibir} disabled={guardando}>
              Registrar recepción
            </Button>
          )}
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-2">Producto</th>
              <th className="text-right py-2">Solicitado</th>
              <th className="text-right py-2">Recibido</th>
              <th className="text-right py-2">Pendiente</th>
              <th className="text-right py-2">Precio unit.</th>
            </tr>
          </thead>
          <tbody>
            {detalles.map((d) => {
              const pend = Math.max(0, Number(d.cantidad_solicitada) - Number(d.cantidad_recibida));
              return (
                <tr key={d.id} className="border-b border-slate-100">
                  <td className="py-2">{d.Producto?.nombre ?? d.producto_id}</td>
                  <td className="py-2 text-right">{d.cantidad_solicitada}</td>
                  <td className="py-2 text-right">{d.cantidad_recibida}</td>
                  <td className="py-2 text-right">{pend}</td>
                  <td className="py-2 text-right">{formatoLempiras(d.precio_unitario)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {modalRecibir && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Registrar recepción</h3>
            <form onSubmit={enviarRecibir} className="space-y-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2">Producto</th>
                    <th className="text-right py-2">Pendiente</th>
                    <th className="text-right py-2">Cant. recibir</th>
                    <th className="text-right py-2">Precio compra *</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsRecibir.map((i) => {
                      const det = detalles.find((d) => d.id === i.detalle_id);
                      const pend = det ? Math.max(0, Number(det.cantidad_solicitada) - Number(det.cantidad_recibida)) : 0;
                      return (
                        <tr key={i.detalle_id} className="border-b border-slate-100">
                          <td className="py-2">{det?.Producto?.nombre ?? i.detalle_id}</td>
                          <td className="py-2 text-right">{pend}</td>
                          <td className="py-2 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={i.cantidad_recibida}
                              onChange={(e) => actualizarCantidadRecibir(i.detalle_id, e.target.value)}
                              className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                            />
                          </td>
                          <td className="py-2 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Requerido al recibir"
                              value={i.costo_unitario ?? ''}
                              onChange={(e) => actualizarCosto(i.detalle_id, e.target.value)}
                              className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setModalRecibir(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Registrar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmEnviado}
        title="Marcar enviado"
        message={confirmEnviado?.msg ?? ''}
        onConfirm={handleMarcarEnviado}
        onClose={() => setConfirmEnviado(null)}
        confirmText="Sí"
        variant="default"
      />
    </div>
  );
}
