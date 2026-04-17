import { useState, useEffect } from 'react';
import { estado, abrir, cerrar, registrarGasto } from '../api/caja';
import { listar as listarSucursales } from '../api/sucursales';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import { formatoLempiras } from '../utils/formatoMoneda';
import { Wallet, Banknote, TrendingUp, TrendingDown, DollarSign, DoorOpen, DoorClosed, Receipt } from 'lucide-react';

const SUCURSAL_DEFAULT = 1;
const CAJA_ADMIN_SUCURSAL_KEY = 'caja_admin_sucursal_id';

export default function Caja() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';
  const [sucursalId, setSucursalId] = useState(SUCURSAL_DEFAULT);
  const [sucursales, setSucursales] = useState([]);
  const [estadoCaja, setEstadoCaja] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalAbrir, setModalAbrir] = useState(false);
  const [modalGasto, setModalGasto] = useState(false);
  const [confirmCerrar, setConfirmCerrar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [montoInicial, setMontoInicial] = useState('');
  const [gastoMonto, setGastoMonto] = useState('');
  const [gastoConcepto, setGastoConcepto] = useState('');

  const cargar = () => {
    setLoading(true);
    setError('');
    estado(sucursalId)
      .then(setEstadoCaja)
      .catch((err) => {
        setError(err.message);
        setEstadoCaja(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [sucursalId]);

  useEffect(() => {
    if (!usuario) return;
    if (!esAdmin) {
      setSucursalId(SUCURSAL_DEFAULT);
      return;
    }
    try {
      const raw = localStorage.getItem(CAJA_ADMIN_SUCURSAL_KEY);
      const n = raw ? parseInt(raw, 10) : NaN;
      if (!Number.isNaN(n) && n >= 1) setSucursalId(n);
    } catch {
      // ignore
    }
  }, [usuario?.id, esAdmin]);

  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, []);

  useEffect(() => {
    if (!esAdmin || sucursales.length === 0) return;
    const ok = sucursales.some((s) => Number(s.id) === Number(sucursalId));
    if (ok) return;
    const first = sucursales[0];
    const id = Number(first.id);
    if (!Number.isNaN(id)) {
      setSucursalId(id);
      try { localStorage.setItem(CAJA_ADMIN_SUCURSAL_KEY, String(id)); } catch { /* ignore */ }
    }
  }, [esAdmin, sucursales, sucursalId]);

  const abrirModalAbrir = () => {
    setMontoInicial('');
    setModalAbrir(true);
  };

  const enviarAbrir = (e) => {
    e.preventDefault();
    const monto = montoInicial.trim() === '' ? 0 : parseFloat(montoInicial);
    if (monto !== 0 && (Number.isNaN(monto) || monto < 0)) {
      setError('Monto inicial debe ser mayor o igual a 0.');
      return;
    }
    setGuardando(true);
    setError('');
    abrir({ sucursal_id: sucursalId, monto_inicial: monto })
      .then(() => {
        setModalAbrir(false);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const handleCerrar = () => {
    setConfirmCerrar(null);
    setGuardando(true);
    setError('');
    cerrar({ sucursal_id: sucursalId })
      .then(cargar)
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const abrirModalGasto = () => {
    setGastoMonto('');
    setGastoConcepto('');
    setModalGasto(true);
  };

  const enviarGasto = (e) => {
    e.preventDefault();
    const monto = parseFloat(gastoMonto);
    if (Number.isNaN(monto) || monto <= 0) {
      setError('Monto requerido y mayor a 0.');
      return;
    }
    setGuardando(true);
    setError('');
    registrarGasto({
      sucursal_id: sucursalId,
      monto,
      concepto: gastoConcepto.trim() || undefined,
    })
      .then(() => {
        setModalGasto(false);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const cajaAbierta = estadoCaja?.caja != null;
  const sucursalNombre = sucursales.find((s) => s.id === sucursalId)?.nombre ?? `Sucursal ${sucursalId}`;

  return (
    <div className="space-y-6">
      <Card title="Caja" icon={Wallet}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {esAdmin ? (
            <>
              <label className="text-sm text-slate-700">Sucursal:</label>
              <select
                value={sucursalId}
                onChange={(e) => {
                  const id = parseInt(e.target.value, 10);
                  if (Number.isNaN(id)) return;
                  setSucursalId(id);
                  try { localStorage.setItem(CAJA_ADMIN_SUCURSAL_KEY, String(id)); } catch { /* ignore */ }
                }}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                {sucursales.length === 0 && <option value={SUCURSAL_DEFAULT}>Sucursal {SUCURSAL_DEFAULT}</option>}
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            </>
          ) : (
            <span className="text-sm text-slate-600">
              Sucursal: {sucursales.find((s) => Number(s.id) === SUCURSAL_DEFAULT)?.nombre ?? `Principal (ID ${SUCURSAL_DEFAULT})`}
            </span>
          )}
        </div>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-10 w-10" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <StatusBadge variant={cajaAbierta ? 'success' : 'neutral'} dot>
                {cajaAbierta ? 'Caja abierta' : 'Caja cerrada'}
              </StatusBadge>
              {cajaAbierta && (
                <>
                  <Button variant="secondary" icon={Receipt} onClick={abrirModalGasto}>
                    Registrar gasto
                  </Button>
                  <Button
                    variant="danger"
                    icon={DoorClosed}
                    onClick={() => setConfirmCerrar({ texto: '¿Cerrar la caja de ' + sucursalNombre + '?' })}
                    disabled={guardando}
                  >
                    Cerrar caja
                  </Button>
                </>
              )}
              {!cajaAbierta && (
                <Button variant="primary" icon={DoorOpen} onClick={abrirModalAbrir} disabled={guardando}>
                  Abrir caja
                </Button>
              )}
            </div>

            {cajaAbierta && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Banknote size={16} className="text-slate-400" />
                    <p className="text-sm text-slate-500">Monto inicial</p>
                  </div>
                  <p className="text-lg font-semibold text-slate-800">
                    {formatoLempiras(estadoCaja?.monto_inicial)}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp size={16} className="text-emerald-500" />
                    <p className="text-sm text-slate-500">Ventas</p>
                  </div>
                  <p className="text-lg font-semibold text-emerald-700">
                    {formatoLempiras(estadoCaja?.monto_ventas)}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingDown size={16} className="text-red-400" />
                    <p className="text-sm text-slate-500">Gastos</p>
                  </div>
                  <p className="text-lg font-semibold text-red-600">
                    {formatoLempiras(estadoCaja?.monto_gastos)}
                  </p>
                </div>
                <div className="bg-sky-50 rounded-lg p-4 border border-sky-200">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign size={16} className="text-sky-500" />
                    <p className="text-sm text-slate-500">Efectivo actual</p>
                  </div>
                  <p className="text-lg font-bold text-sky-700">
                    {formatoLempiras(estadoCaja?.efectivo_actual)}
                  </p>
                </div>
              </div>
            )}

            {!cajaAbierta && estadoCaja && (
              <p className="text-sm text-slate-600">
                No hay caja abierta en {sucursalNombre}. Abra la caja para registrar ventas y gastos.
              </p>
            )}
          </div>
        )}
      </Card>

      {modalAbrir && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Abrir caja</h3>
            <form onSubmit={enviarAbrir} className="space-y-4">
              <Input
                label="Monto inicial (opcional)"
                type="number"
                step="0.01"
                min="0"
                value={montoInicial}
                onChange={(e) => setMontoInicial(e.target.value)}
                placeholder="0.00"
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setModalAbrir(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Abriendo…' : 'Abrir'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalGasto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Registrar gasto</h3>
            <form onSubmit={enviarGasto} className="space-y-4">
              <Input
                label="Monto"
                type="number"
                step="0.01"
                min="0.01"
                value={gastoMonto}
                onChange={(e) => setGastoMonto(e.target.value)}
                required
                placeholder="0.00"
              />
              <Input
                label="Concepto (opcional)"
                value={gastoConcepto}
                onChange={(e) => setGastoConcepto(e.target.value)}
                placeholder="Descripción del gasto"
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setModalGasto(false)}>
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
        open={!!confirmCerrar}
        title="Cerrar caja"
        message={confirmCerrar?.texto ?? ''}
        onConfirm={handleCerrar}
        onClose={() => setConfirmCerrar(null)}
        confirmText="Cerrar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
