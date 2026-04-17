import { useState, useEffect } from 'react';
import { listarPorSucursal, bajoStock, ajuste as apiAjuste, actualizar as actualizarInventario } from '../api/inventario';
import { listar as listarProductos } from '../api/productos';
import { listar as listarSucursales } from '../api/sucursales';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';
import { Warehouse, Settings, Edit, Package } from 'lucide-react';

const SUCURSAL_DEFAULT = 1;
const INV_ADMIN_SUCURSAL_KEY = 'inventario_admin_sucursal_id';

export default function Inventario() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';
  const [sucursalId, setSucursalId] = useState(SUCURSAL_DEFAULT);
  const [sucursales, setSucursales] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verBajoStock, setVerBajoStock] = useState(false);
  const [modalAjuste, setModalAjuste] = useState(false);
  const [modalEditar, setModalEditar] = useState(null);
  const [productos, setProductos] = useState([]);
  const [ajusteProductoId, setAjusteProductoId] = useState('');
  const [ajusteCantidad, setAjusteCantidad] = useState('');
  const [ajusteDelta, setAjusteDelta] = useState('');
  const [ajusteConcepto, setAjusteConcepto] = useState('');
  const [editCantidad, setEditCantidad] = useState('');
  const [editNivelBajo, setEditNivelBajo] = useState('');
  const [guardando, setGuardando] = useState(false);

  const sucursalActiva = esAdmin ? sucursalId : SUCURSAL_DEFAULT;

  const cargar = () => {
    setLoading(true);
    const fn = verBajoStock ? bajoStock : listarPorSucursal;
    fn(sucursalActiva)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!usuario) return;
    if (!esAdmin) {
      setSucursalId(SUCURSAL_DEFAULT);
      return;
    }
    try {
      const raw = localStorage.getItem(INV_ADMIN_SUCURSAL_KEY);
      const n = raw ? parseInt(raw, 10) : NaN;
      if (!Number.isNaN(n) && n >= 1) setSucursalId(n);
    } catch {
      // ignore
    }
  }, [usuario?.id, esAdmin]);

  useEffect(() => {
    if (!esAdmin) return;
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, [esAdmin]);

  useEffect(() => {
    if (!esAdmin || sucursales.length === 0) return;
    const ok = sucursales.some((s) => Number(s.id) === Number(sucursalId));
    if (ok) return;
    const first = sucursales[0];
    const id = Number(first.id);
    if (!Number.isNaN(id)) {
      setSucursalId(id);
      try {
        localStorage.setItem(INV_ADMIN_SUCURSAL_KEY, String(id));
      } catch {
        // ignore
      }
    }
  }, [esAdmin, sucursales, sucursalId]);

  useEffect(() => {
    cargar();
  }, [verBajoStock, sucursalActiva]);

  useEffect(() => {
    listarProductos()
      .then(setProductos)
      .catch(() => setProductos([]));
  }, []);

  const abrirAjuste = () => {
    setAjusteProductoId('');
    setAjusteCantidad('');
    setAjusteDelta('');
    setAjusteConcepto('');
    setModalAjuste(true);
  };

  const enviarAjuste = (e) => {
    e.preventDefault();
    const productoId = parseInt(ajusteProductoId, 10);
    if (Number.isNaN(productoId)) {
      setError('Seleccione un producto.');
      return;
    }
    const cantidadVal = ajusteCantidad.trim() !== '' ? parseFloat(ajusteCantidad) : undefined;
    const deltaVal = ajusteDelta.trim() !== '' ? parseFloat(ajusteDelta) : undefined;
    if (cantidadVal === undefined && deltaVal === undefined) {
      setError('Indique cantidad (nueva) o delta (ajuste +/-).');
      return;
    }
    setGuardando(true);
    setError('');
    const body = {
      sucursal_id: sucursalActiva,
      producto_id: productoId,
      concepto: ajusteConcepto.trim() || undefined,
    };
    if (cantidadVal !== undefined) body.cantidad = cantidadVal;
    else body.delta = deltaVal;
    apiAjuste(body)
      .then(() => {
        setModalAjuste(false);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const abrirEditar = (inv) => {
    setModalEditar(inv);
    setEditCantidad(String(inv.cantidad ?? ''));
    setEditNivelBajo(inv.nivel_bajo_stock != null ? String(inv.nivel_bajo_stock) : '');
  };

  const cerrarEditar = () => {
    setModalEditar(null);
    setEditCantidad('');
    setEditNivelBajo('');
  };

  const guardarEditar = (e) => {
    e.preventDefault();
    if (!modalEditar) return;
    const cantidad = editCantidad.trim() === '' ? undefined : parseFloat(editCantidad);
    const nivelBajo = editNivelBajo.trim() === '' ? null : parseFloat(editNivelBajo);
    if (cantidad !== undefined && Number.isNaN(cantidad)) return;
    setGuardando(true);
    setError('');
    actualizarInventario(modalEditar.id, {
      ...(cantidad !== undefined && { cantidad }),
      ...(editNivelBajo !== '' && { nivel_bajo_stock: Number.isNaN(parseFloat(editNivelBajo)) ? null : nivelBajo }),
    })
      .then(() => {
        cerrarEditar();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const {
    paginatedData,
    totalItems,
    currentPage,
    pageSize,
    setPage,
    setPageSize,
  } = usePagination(items, 10);

  return (
    <div className="space-y-6">
      <Card title="Inventario por sucursal" icon={Warehouse}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {esAdmin ? (
            <div className="flex gap-2 items-center">
              <label className="text-sm text-slate-700">Sucursal:</label>
              <select
                value={String(sucursalId)}
                onChange={(e) => {
                  const id = parseInt(e.target.value, 10);
                  if (Number.isNaN(id)) return;
                  setSucursalId(id);
                  try {
                    localStorage.setItem(INV_ADMIN_SUCURSAL_KEY, String(id));
                  } catch {
                    // ignore
                  }
                }}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                {sucursales.length === 0 && (
                  <option value={String(SUCURSAL_DEFAULT)}>Sucursal {SUCURSAL_DEFAULT}</option>
                )}
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-sm text-slate-600">Sucursal: principal (ID {SUCURSAL_DEFAULT})</span>
          )}
          <Button icon={Settings} onClick={abrirAjuste}>Ajuste de inventario</Button>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={verBajoStock}
              onChange={(e) => setVerBajoStock(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-700">Ver solo bajo stock</span>
          </label>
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
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Producto
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Código
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Tipo
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Cantidad
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Nivel bajo stock
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Package size={32} className="text-slate-300" />
                        <p className="text-sm text-slate-500">
                          {verBajoStock ? 'No hay productos bajo stock' : 'No hay inventario'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 text-sm text-slate-700">
                        {inv.Producto?.nombre ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-700">
                        {inv.Producto?.codigo ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-700">
                        {inv.Producto?.tipo ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm font-medium text-slate-800">
                        {Number(inv.cantidad).toFixed(2)}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-700">
                        {inv.nivel_bajo_stock ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-right">
                        <Button variant="secondary" size="sm" icon={Edit} onClick={() => abrirEditar(inv)}>
                          Editar
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {items.length > 0 && (
              <Pagination
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </div>
        )}
      </Card>

      {modalAjuste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Ajuste de inventario</h3>
            <form onSubmit={enviarAjuste} className="space-y-4">
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 mb-1">Producto</span>
                <select
                  value={ajusteProductoId}
                  onChange={(e) => setAjusteProductoId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:ring-sky-500 focus:border-sky-500"
                  required
                >
                  <option value="">Seleccione...</option>
                  {productos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} – {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Cantidad (nueva total, opcional)"
                type="number"
                step="any"
                value={ajusteCantidad}
                onChange={(e) => setAjusteCantidad(e.target.value)}
              />
              <Input
                label="Delta (ajuste +/−, opcional)"
                type="number"
                step="any"
                value={ajusteDelta}
                onChange={(e) => setAjusteDelta(e.target.value)}
                placeholder="Ej: 5 o -3"
              />
              <Input
                label="Concepto (opcional)"
                value={ajusteConcepto}
                onChange={(e) => setAjusteConcepto(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={() => setModalAjuste(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Aplicar ajuste'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Editar inventario – {modalEditar.Producto?.nombre ?? modalEditar.Producto?.codigo ?? 'Producto'}
            </h3>
            <form onSubmit={guardarEditar} className="space-y-4">
              <Input
                label="Cantidad"
                type="number"
                step="any"
                min="0"
                value={editCantidad}
                onChange={(e) => setEditCantidad(e.target.value)}
                required
              />
              <Input
                label="Nivel bajo stock (opcional)"
                type="number"
                step="any"
                min="0"
                value={editNivelBajo}
                onChange={(e) => setEditNivelBajo(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarEditar}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
