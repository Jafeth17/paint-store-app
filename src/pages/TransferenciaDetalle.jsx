import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerPorId, confirmar } from '../api/transferencias';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';

export default function TransferenciaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transferencia, setTransferencia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarDlg, setConfirmarDlg] = useState(null);

  const cargar = () => {
    if (!id) return;
    setLoading(true);
    obtenerPorId(id)
      .then(setTransferencia)
      .catch((err) => {
        setError(err.message);
        setTransferencia(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [id]);

  const handleConfirmar = () => {
    setConfirmarDlg(null);
    setGuardando(true);
    setError('');
    confirmar(parseInt(id, 10))
      .then((t) => {
        setTransferencia(t);
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const puedeConfirmar = transferencia && transferencia.estado === 'pendiente';

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }
  if (!transferencia) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Transferencia no encontrada</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/transferencias')}>
          Volver
        </Button>
      </div>
    );
  }

  const detalles = transferencia.DetalleTransferencia || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/transferencias')}>
          ← Volver
        </Button>
      </div>
      <Card title={`Transferencia #${transferencia.id}`}>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <span className="text-slate-500 text-sm">Origen:</span>
            <p className="font-medium">{transferencia.SucursalOrigen?.nombre}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Destino:</span>
            <p className="font-medium">{transferencia.SucursalDestino?.nombre}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Fecha:</span>
            <p className="font-medium">{transferencia.fecha}</p>
          </div>
          <div>
            <span className="text-slate-500 text-sm">Estado:</span>
            <p>
              <span
                className={`inline-flex px-2 py-1 rounded text-sm font-medium ${
                  transferencia.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {transferencia.estado}
              </span>
            </p>
          </div>
        </div>
        {puedeConfirmar && (
          <div className="mb-4">
            <Button
              variant="primary"
              onClick={() => setConfirmarDlg({ msg: '¿Confirmar recepción? Se descontará el stock de origen y se sumará al destino.' })}
              disabled={guardando}
            >
              Confirmar recepción
            </Button>
          </div>
        )}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-2">Producto</th>
              <th className="text-right py-2">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            {detalles.map((d) => (
              <tr key={d.id} className="border-b border-slate-100">
                <td className="py-2">{d.Producto?.nombre ?? d.producto_id}</td>
                <td className="py-2 text-right">{d.cantidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <ConfirmDialog
        open={!!confirmarDlg}
        title="Confirmar transferencia"
        message={confirmarDlg?.msg ?? ''}
        onConfirm={handleConfirmar}
        onClose={() => setConfirmarDlg(null)}
        confirmText="Confirmar"
        variant="default"
      />
    </div>
  );
}
