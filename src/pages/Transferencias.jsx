import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { listar, crear } from '../api/transferencias';
import { listar as listarSucursales } from '../api/sucursales';
import { listarPorSucursal } from '../api/inventario';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';
import { ArrowLeftRight, Plus } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';

const SUCURSAL_DEFAULT = 1;

export default function Transferencias() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [modalCrear, setModalCrear] = useState(false);
  const [sucursales, setSucursales] = useState([]);
  const [formOrigenId, setFormOrigenId] = useState(String(SUCURSAL_DEFAULT));
  const [formDestinoId, setFormDestinoId] = useState('');
  const [itemsForm, setItemsForm] = useState([]);
  const [inventarioOrigen, setInventarioOrigen] = useState([]);
  const [buscarProducto, setBuscarProducto] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = () => {
    setLoading(true);
    const filtros = filtroSucursal ? { sucursal_id: filtroSucursal } : {};
    listar(filtros)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [filtroSucursal]);
  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, []);

  useEffect(() => {
    if (modalCrear && formOrigenId) {
      listarPorSucursal(formOrigenId)
        .then(setInventarioOrigen)
        .catch(() => setInventarioOrigen([]));
    }
  }, [modalCrear, formOrigenId]);

  const abrirCrear = () => {
    setFormOrigenId(sucursales[0]?.id ? String(sucursales[0].id) : String(SUCURSAL_DEFAULT));
    setFormDestinoId(sucursales[1]?.id ? String(sucursales[1].id) : '');
    setItemsForm([]);
    setBuscarProducto('');
    listarPorSucursal(sucursales[0]?.id || SUCURSAL_DEFAULT).then(setInventarioOrigen).catch(() => setInventarioOrigen([]));
    setModalCrear(true);
  };

  const agregarProducto = (invItem, cantidad = 1) => {
    const cant = parseFloat(cantidad) || 1;
    if (cant <= 0) return;
    const prod = invItem.Producto || invItem;
    const prodId = prod.id ?? invItem.producto_id;
    const stock = Number(invItem.cantidad) || 0;
    if (cant > stock) return;
    if (itemsForm.some((i) => i.producto_id === prodId)) return;
    setItemsForm((prev) => [
      ...prev,
      {
        producto_id: prodId,
        cantidad: cant,
        nombre: prod.nombre ?? `Producto ${prodId}`,
      },
    ]);
  };

  const quitarItem = (idx) => {
    setItemsForm((prev) => prev.filter((_, i) => i !== idx));
  };

  const enviarCrear = (e) => {
    e.preventDefault();
    if (!formDestinoId || formOrigenId === formDestinoId) {
      setError('Seleccione sucursal destino distinta a origen.');
      return;
    }
    if (itemsForm.length === 0) {
      setError('Agregue al menos un producto.');
      return;
    }
    setGuardando(true);
    setError('');
    crear({
      sucursal_origen_id: Number(formOrigenId),
      sucursal_destino_id: Number(formDestinoId),
      items: itemsForm.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
    })
      .then(() => {
        setModalCrear(false);
        setItemsForm([]);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const { paginatedData, totalItems, currentPage, pageSize, setPage, setPageSize } = usePagination(items, 10);

  const columns = [
    { key: 'id', label: 'ID', render: (v) => v },
    { key: 'fecha', label: 'Fecha' },
    { key: 'SucursalOrigen', label: 'Origen', render: (v) => v?.nombre ?? '-' },
    { key: 'SucursalDestino', label: 'Destino', render: (v) => v?.nombre ?? '-' },
    {
      key: 'estado',
      label: 'Estado',
      render: (v) => (
        <StatusBadge variant={v === 'confirmada' ? 'success' : 'warning'} dot>{v}</StatusBadge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <Link to={`/transferencias/${row.id}`} className="text-sky-600 hover:text-sky-700 font-medium">
          Ver
        </Link>
      ),
    },
  ];

  const prodId = (i) => i.producto_id ?? i.Producto?.id;
  const disponiblesParaAgregar = inventarioOrigen.filter(
    (i) => Number(i.cantidad) > 0 && !itemsForm.some((it) => it.producto_id === prodId(i))
  );

  return (
    <div className="space-y-6">
      <Card title="Transferencias entre sucursales" icon={ArrowLeftRight}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Sucursal:</label>
            <select
              value={filtroSucursal}
              onChange={(e) => setFiltroSucursal(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Todas</option>
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
          <Button variant="primary" icon={Plus} onClick={abrirCrear}>
            Nueva transferencia
          </Button>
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
          <>
            <Table columns={columns} data={paginatedData} emptyMessage="No hay transferencias" />
            {items.length > 0 && (
              <Pagination
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(v) => {
                  setPageSize(v);
                  setPage(1);
                }}
              />
            )}
          </>
        )}
      </Card>

      {modalCrear && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Nueva transferencia</h3>
            <form onSubmit={enviarCrear} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal origen *</label>
                  <select
                    value={formOrigenId}
                    onChange={(e) => {
                      setFormOrigenId(e.target.value);
                      listarInventario(e.target.value).then(setInventarioOrigen).catch(() => setInventarioOrigen([]));
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    {sucursales.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal destino *</label>
                  <select
                    value={formDestinoId}
                    onChange={(e) => setFormDestinoId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="">Seleccionar</option>
                    {sucursales
                      .filter((s) => String(s.id) !== formOrigenId)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Productos con stock en origen</label>
                <input
                  type="text"
                  value={buscarProducto}
                  onChange={(e) => setBuscarProducto(e.target.value)}
                  placeholder="Buscar producto"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm mb-2"
                />
                <div className="border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                  {disponiblesParaAgregar
                    .filter((i) => {
                      const prod = i.Producto || i;
                      const nom = (prod.nombre || '').toLowerCase();
                      const cod = (prod.codigo || '').toLowerCase();
                      const q = buscarProducto.toLowerCase();
                      return !q || nom.includes(q) || cod.includes(q);
                    })
                    .slice(0, 15)
                    .map((i) => {
                      const prod = i.Producto || i;
                      const pid = prod.id ?? i.producto_id;
                      const stock = Number(i.cantidad);
                      return (
                        <div
                          key={pid}
                          className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                        >
                          <span className="text-sm">
                            {prod.codigo} - {prod.nombre} (stock: {stock})
                          </span>
                          <div className="flex gap-2 items-center">
                            <input
                              type="number"
                              placeholder="Cant."
                              min="1"
                              max={stock}
                              defaultValue="1"
                              className="w-20 px-2 py-1 border border-slate-300 rounded text-sm trans-cant"
                            />
                            <Button
                              variant="secondary"
                              type="button"
                              onClick={(ev) => {
                                const row = ev.target.closest('div').parentElement;
                                const cantInp = row.querySelector('.trans-cant');
                                agregarProducto(i, cantInp?.value || 1);
                              }}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
                {itemsForm.length > 0 && (
                  <div className="mt-3 border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-3 py-2">Producto</th>
                          <th className="text-right px-3 py-2">Cantidad</th>
                          <th className="w-10" />
                        </tr>
                      </thead>
                      <tbody>
                        {itemsForm.map((it, idx) => (
                          <tr key={idx} className="border-t border-slate-100">
                            <td className="px-3 py-2">{it.nombre}</td>
                            <td className="px-3 py-2 text-right">{it.cantidad}</td>
                            <td>
                              <button type="button" onClick={() => quitarItem(idx)} className="text-red-600 hover:text-red-700">
                                ×
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setModalCrear(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Crear'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
