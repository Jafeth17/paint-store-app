import { useEffect, useMemo, useRef, useState } from 'react';
import { listar as listarProductos, obtenerPrecios } from '../api/productos';
import { listarPorSucursal } from '../api/inventario';
import { crearPos } from '../api/ventas';
import { listar as listarSucursales } from '../api/sucursales';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import PaymentModal from '../components/ui/PaymentModal';
import { formatoLempiras } from '../utils/formatoMoneda';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Package,
  AlertTriangle,
  X,
  FilePlus,
  Wrench,
} from 'lucide-react';

const LISTA_PRECIO_GENERAL_ID = 1;
const DEBOUNCE_MS = 300;
const POS_DRAFTS_KEY = 'pos_drafts_v1';
const POS_ACTIVE_DRAFT_KEY = 'pos_active_draft_v1';
const POS_DRAFT_LEGACY_KEY = 'pos_draft_v1';
const POS_SUCURSAL_DEFAULT = 1;
const POS_ADMIN_SUCURSAL_KEY = 'pos_admin_sucursal_id';

function uid() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function POS() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sucursalId, setSucursalId] = useState(POS_SUCURSAL_DEFAULT);
  const [sucursales, setSucursales] = useState([]);
  const [stockMap, setStockMap] = useState(() => new Map());
  const [cargandoStock, setCargandoStock] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);
  const persistDisabledRef = useRef(false);
  const [draftsCorrupt, setDraftsCorrupt] = useState(false);

  const [buscarProducto, setBuscarProducto] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [buscandoProductos, setBuscandoProductos] = useState(false);
  const debounceRef = useRef(null);
  const buscarInputRef = useRef(null);

  const [drafts, setDrafts] = useState([]);
  const [activeDraftId, setActiveDraftId] = useState(null);
  const [draftNombre, setDraftNombre] = useState('');
  const draftsRef = useRef(drafts);
  const activeDraftIdRef = useRef(activeDraftId);

  const [itemsForm, setItemsForm] = useState([]);
  const [modalPago, setModalPago] = useState(false);

  const invalidStockItems = useMemo(() => {
    return itemsForm
      .map((it) => {
        const disp = Number(stockMap.get(Number(it.producto_id)) ?? 0);
        const cant = Number(it.cantidad) || 0;
        return { ...it, disp, cant, invalid: cant > disp };
      })
      .filter((x) => x.invalid);
  }, [itemsForm, stockMap]);

  // --- Hydration & draft logic (unchanged) ---
  useEffect(() => {
    try {
      const raw = localStorage.getItem(POS_DRAFTS_KEY);
      const rawActive = localStorage.getItem(POS_ACTIVE_DRAFT_KEY);
      let parsed = null;
      if (raw) {
        try { parsed = JSON.parse(raw); } catch (e) {
          persistDisabledRef.current = true;
          setDraftsCorrupt(true);
          throw e;
        }
      } else {
        const legacyRaw = localStorage.getItem(POS_DRAFT_LEGACY_KEY);
        if (legacyRaw) { try { parsed = JSON.parse(legacyRaw); } catch { /* ignore */ } }
      }
      let list = Array.isArray(parsed?.drafts) ? parsed.drafts
        : Array.isArray(parsed) ? parsed
        : Array.isArray(parsed?.items) ? [{ id: uid(), nombre: 'Venta 1', items: parsed.items, updatedAt: Date.now() }]
        : [];
      list = list.filter((d) => d && (d.id || d.nombre || d.items)).map((d, idx) => ({
        id: d.id || uid(), nombre: d.nombre || `Venta ${idx + 1}`,
        items: Array.isArray(d.items) ? d.items : [], updatedAt: d.updatedAt || Date.now(),
      }));
      let active = rawActive || parsed?.activeDraftId || null;
      if (list.length === 0) {
        const d0 = { id: uid(), nombre: 'Venta 1', items: [], updatedAt: Date.now() };
        draftsRef.current = [d0]; activeDraftIdRef.current = d0.id;
        setDrafts([d0]); setActiveDraftId(d0.id); setItemsForm([]); setDraftNombre(d0.nombre);
      } else {
        if (!active || !list.some((d) => d.id === active)) active = list[0].id;
        draftsRef.current = list; activeDraftIdRef.current = active;
        setDrafts(list); setActiveDraftId(active);
        const d = list.find((x) => x.id === active);
        setItemsForm(Array.isArray(d?.items) ? d.items : []); setDraftNombre(d?.nombre ?? '');
      }
    } catch { /* ignore */ }
    hydratedRef.current = true; setHydrated(true);
    setTimeout(() => buscarInputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    if (!usuario) return;
    if (!esAdmin) { setSucursalId(POS_SUCURSAL_DEFAULT); return; }
    try {
      const raw = localStorage.getItem(POS_ADMIN_SUCURSAL_KEY);
      const n = raw ? parseInt(raw, 10) : NaN;
      if (!Number.isNaN(n) && n >= 1) setSucursalId(n); else setSucursalId(POS_SUCURSAL_DEFAULT);
    } catch { setSucursalId(POS_SUCURSAL_DEFAULT); }
  }, [usuario, esAdmin]);

  useEffect(() => {
    if (!esAdmin) return;
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, [esAdmin]);

  useEffect(() => {
    if (!esAdmin || sucursales.length === 0) return;
    const ok = sucursales.some((s) => Number(s.id) === Number(sucursalId));
    if (ok) return;
    const first = sucursales[0]; const id = Number(first.id);
    if (Number.isNaN(id)) return;
    setSucursalId(id);
    try { localStorage.setItem(POS_ADMIN_SUCURSAL_KEY, String(id)); } catch { /* ignore */ }
  }, [esAdmin, sucursales, sucursalId]);

  const cambiarSucursalAdmin = (val) => {
    const id = parseInt(val, 10);
    if (Number.isNaN(id) || id < 1) return;
    setSucursalId(id);
    try { localStorage.setItem(POS_ADMIN_SUCURSAL_KEY, String(id)); } catch { /* ignore */ }
    setSuccess(''); setError('');
  };

  useEffect(() => { draftsRef.current = drafts; activeDraftIdRef.current = activeDraftId; }, [drafts, activeDraftId]);

  const persistNow = () => {
    if (!hydratedRef.current || persistDisabledRef.current) return;
    try {
      const d = draftsRef.current; const a = activeDraftIdRef.current;
      localStorage.setItem(POS_DRAFTS_KEY, JSON.stringify({ drafts: d, activeDraftId: a, updatedAt: Date.now() }));
      if (a) localStorage.setItem(POS_ACTIVE_DRAFT_KEY, a);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    const onVis = () => { if (document.visibilityState !== 'visible') persistNow(); };
    const onBeforeUnload = () => persistNow();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { persistNow(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('beforeunload', onBeforeUnload); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sid = esAdmin ? sucursalId : POS_SUCURSAL_DEFAULT;
    setCargandoStock(true);
    listarPorSucursal(sid)
      .then((inv) => {
        const m = new Map();
        (inv || []).forEach((row) => { const pid = row.producto_id ?? row.Producto?.id; if (pid) m.set(Number(pid), Number(row.cantidad) || 0); });
        setStockMap(m);
      })
      .catch(() => setStockMap(new Map()))
      .finally(() => setCargandoStock(false));
  }, [sucursalId, esAdmin]);

  useEffect(() => { if (hydrated) persistNow(); }, [drafts, activeDraftId, hydrated]);

  useEffect(() => {
    if (!activeDraftId || !hydratedRef.current) return;
    setDrafts((prev) => prev.some((d) => d.id === activeDraftId)
      ? prev.map((d) => d.id === activeDraftId ? { ...d, items: itemsForm, updatedAt: Date.now() } : d) : prev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsForm]);

  const repararBorradores = () => {
    try { const raw = localStorage.getItem(POS_DRAFTS_KEY); if (raw) localStorage.setItem(`${POS_DRAFTS_KEY}_backup_${Date.now()}`, raw); } catch { /* ignore */ }
    try { localStorage.removeItem(POS_DRAFTS_KEY); localStorage.removeItem(POS_ACTIVE_DRAFT_KEY); localStorage.removeItem(POS_DRAFT_LEGACY_KEY); } catch { /* ignore */ }
    persistDisabledRef.current = false; setDraftsCorrupt(false);
    window.location.reload();
  };

  const cambiarDraft = (id) => {
    if (!id || id === activeDraftId) return;
    const d = drafts.find((x) => x.id === id);
    setActiveDraftId(id); setItemsForm(Array.isArray(d?.items) ? d.items : []);
    setDraftNombre(d?.nombre ?? ''); setBuscarProducto(''); setResultadosBusqueda([]);
    setError(''); setSuccess('');
    setTimeout(() => buscarInputRef.current?.focus(), 100);
  };

  const renombrarDraftActivo = () => {
    if (!activeDraftId) return;
    const nombre = draftNombre.trim();
    if (!nombre) return;
    setDrafts((prev) => prev.map((d) => (d.id === activeDraftId ? { ...d, nombre } : d)));
  };

  const nuevoDraft = () => {
    const n = drafts.length + 1;
    const d = { id: uid(), nombre: `Venta ${n}`, items: [], updatedAt: Date.now() };
    setDrafts((prev) => [d, ...prev]); setActiveDraftId(d.id); setItemsForm([]); setDraftNombre(d.nombre);
    setBuscarProducto(''); setResultadosBusqueda([]); setError(''); setSuccess('');
    setTimeout(() => buscarInputRef.current?.focus(), 100);
  };

  const total = useMemo(() => itemsForm.reduce((s, it) => s + Number(it.cantidad) * Number(it.precio_unitario || 0), 0), [itemsForm]);

  useEffect(() => {
    if (!buscarProducto || buscarProducto.trim().length < 2) { setResultadosBusqueda([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setBuscandoProductos(true);
    debounceRef.current = setTimeout(() => {
      listarProductos({ buscar: buscarProducto.trim() })
        .then((list) => setResultadosBusqueda(list.filter((p) => !itemsForm.some((i) => i.producto_id === p.id))))
        .catch(() => setResultadosBusqueda([]))
        .finally(() => setBuscandoProductos(false));
      debounceRef.current = null;
    }, DEBOUNCE_MS);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [buscarProducto, itemsForm]);

  const cargarPrecioGeneral = async (productoId) => {
    const precios = await obtenerPrecios(productoId);
    const general = precios.find((p) => Number(p.lista_precio_id) === LISTA_PRECIO_GENERAL_ID);
    if (general?.precio != null) return Number(general.precio);
    return precios?.[0]?.precio != null ? Number(precios[0].precio) : 0;
  };

  const agregarProducto = async (prod) => {
    setError('');
    if (itemsForm.some((i) => i.producto_id === prod.id)) return;
    const stock = stockMap.get(Number(prod.id)) ?? 0;
    if (stock <= 0) { setError(`Sin stock para "${prod.codigo ? `${prod.codigo} - ` : ''}${prod.nombre}".`); return; }
    const precioUnit = await cargarPrecioGeneral(prod.id);
    if (!precioUnit || precioUnit <= 0) { setError(`Sin precio válido para "${prod.nombre}".`); return; }
    setItemsForm((prev) => [...prev, { producto_id: prod.id, nombre: prod.nombre ?? `Producto ${prod.id}`, codigo: prod.codigo, cantidad: 1, precio_unitario: precioUnit }]);
    setBuscarProducto(''); setResultadosBusqueda([]);
    buscarInputRef.current?.focus();
  };

  const quitarItem = (idx) => setItemsForm((prev) => prev.filter((_, i) => i !== idx));
  const actualizarCantidad = (idx, val) => {
    const n = parseFloat(val);
    if (Number.isNaN(n) || n < 0.01) return;
    setItemsForm((prev) => prev.map((it, i) => (i === idx ? { ...it, cantidad: n } : it)));
  };
  const incrementarCantidad = (idx, delta) => {
    setItemsForm((prev) => prev.map((it, i) => {
      if (i !== idx) return it;
      const nuevo = Math.max(0.01, (Number(it.cantidad) || 0) + delta);
      return { ...it, cantidad: Math.round(nuevo * 100) / 100 };
    }));
  };

  const abrirPago = (e) => {
    e?.preventDefault();
    setError(''); setSuccess('');
    if (itemsForm.length === 0) { setError('Agregue al menos un producto.'); return; }
    if (invalidStockItems.length > 0) { setError('Hay productos con cantidad mayor a la disponibilidad.'); return; }
    if (!total || total <= 0) { setError('Total inválido.'); return; }
    setModalPago(true);
  };

  const confirmarPago = async (pago) => {
    setError(''); setSuccess(''); setLoading(true);
    try {
      await crearPos({
        sucursal_id: esAdmin ? sucursalId : POS_SUCURSAL_DEFAULT,
        items: itemsForm.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: i.precio_unitario })),
        monto_pagado: pago?.monto_pagado ?? total, metodo_pago: pago?.metodo_pago ?? 'efectivo',
      });
      setItemsForm([]); setBuscarProducto(''); setResultadosBusqueda([]);
      if (activeDraftId) setDrafts((prev) => prev.map((d) => (d.id === activeDraftId ? { ...d, items: [], updatedAt: Date.now() } : d)));
      setModalPago(false); setSuccess('Venta registrada correctamente.');
      buscarInputRef.current?.focus();
    } catch (err) { setError(err.message || 'Error al crear venta POS'); } finally { setLoading(false); }
  };

  const sortedDrafts = useMemo(() => drafts.slice().sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)), [drafts]);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Toolbar */}
      <div className="shrink-0 bg-white border-b border-slate-200 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          {esAdmin && (
            <select value={String(sucursalId)} onChange={(e) => cambiarSucursalAdmin(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white">
              {sucursales.length === 0 && <option value={String(POS_SUCURSAL_DEFAULT)}>Sucursal {POS_SUCURSAL_DEFAULT}</option>}
              {sucursales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          )}
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
            {sortedDrafts.map((d) => (
              <button key={d.id} type="button" onClick={() => cambiarDraft(d.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  d.id === activeDraftId ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-slate-100'
                }`}>
                {d.nombre}{d.items?.length > 0 ? ` (${d.items.length})` : ''}
              </button>
            ))}
          </div>
          <Button size="sm" variant="outline" icon={FilePlus} onClick={nuevoDraft} disabled={loading}>
            Nueva
          </Button>
        </div>
        {activeDraftId && (
          <div className="mt-2 flex items-center gap-2">
            <input value={draftNombre} onChange={(e) => setDraftNombre(e.target.value)} onBlur={renombrarDraftActivo}
              className="px-2 py-1 border border-slate-200 rounded text-sm text-slate-600 w-48"
              placeholder="Nombre del borrador" />
          </div>
        )}
      </div>

      {/* Alerts */}
      {(draftsCorrupt || success || error) && (
        <div className="shrink-0 px-4 pt-3 space-y-2">
          {draftsCorrupt && (
            <div className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
              <AlertTriangle size={16} className="shrink-0" />
              <span className="flex-1">Borradores corruptos detectados.</span>
              <Button size="sm" variant="secondary" icon={Wrench} onClick={repararBorradores}>Reparar</Button>
            </div>
          )}
          {success && (
            <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center justify-between">
              {success}
              <button type="button" onClick={() => setSuccess('')} className="text-emerald-500 hover:text-emerald-700"><X size={14} /></button>
            </div>
          )}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between">
              {error}
              <button type="button" onClick={() => setError('')} className="text-red-400 hover:text-red-600"><X size={14} /></button>
            </div>
          )}
        </div>
      )}

      {/* Two-panel layout */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT: Product catalog */}
        <div className="flex-1 flex flex-col min-h-0 p-4 overflow-y-auto">
          <div className="relative mb-4">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search size={18} />
            </div>
            <input ref={buscarInputRef} type="text" value={buscarProducto}
              onChange={(e) => setBuscarProducto(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && resultadosBusqueda.length > 0) { e.preventDefault(); agregarProducto(resultadosBusqueda[0]); } }}
              placeholder="Buscar por código o nombre..."
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white"
            />
            {cargandoStock && <p className="text-xs text-slate-400 mt-1.5 pl-1">Cargando stock...</p>}
          </div>

          {buscandoProductos && (
            <div className="flex items-center gap-2 text-sm text-slate-500 py-4 justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-200 border-t-sky-500" />
              Buscando...
            </div>
          )}

          {!buscandoProductos && resultadosBusqueda.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {resultadosBusqueda.slice(0, 12).map((p) => {
                const stock = stockMap.get(Number(p.id)) ?? 0;
                return (
                  <button key={p.id} type="button" onClick={() => agregarProducto(p)}
                    className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-sky-300 hover:shadow-sm transition-all group">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-800 truncate">{p.nombre}</p>
                        {p.codigo && <p className="text-xs text-slate-400 mt-0.5 font-mono">{p.codigo}</p>}
                      </div>
                      <div className="shrink-0 w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus size={16} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                      }`}>
                        Stock: {stock}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {!buscandoProductos && resultadosBusqueda.length === 0 && buscarProducto.trim().length >= 2 && (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Package size={40} className="mb-3" />
              <p className="text-sm">No se encontraron productos</p>
            </div>
          )}

          {!buscarProducto && resultadosBusqueda.length === 0 && (
            <div className="flex flex-col items-center justify-center flex-1 text-slate-300 py-12">
              <Search size={48} className="mb-3" />
              <p className="text-sm text-slate-400">Busque un producto por código o nombre</p>
            </div>
          )}
        </div>

        {/* RIGHT: Cart */}
        <div className="lg:w-96 shrink-0 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
            <ShoppingCart size={18} className="text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-700">Carrito</h3>
            <span className="text-xs text-slate-400 ml-auto">{itemsForm.length} {itemsForm.length === 1 ? 'item' : 'items'}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {itemsForm.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-300">
                <ShoppingCart size={36} className="mb-2" />
                <p className="text-sm text-slate-400">Carrito vacío</p>
                <p className="text-xs text-slate-400 mt-1">Busque y agregue productos</p>
              </div>
            )}
            {itemsForm.map((it, idx) => {
              const stock = stockMap.get(Number(it.producto_id)) ?? 0;
              const exceeds = Number(it.cantidad) > stock;
              return (
                <div key={it.producto_id} className={`bg-white rounded-lg border p-3 ${exceeds ? 'border-red-300' : 'border-slate-200'}`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-800 truncate">{it.nombre}</p>
                      <p className="text-xs text-slate-400">{formatoLempiras(it.precio_unitario)} c/u</p>
                    </div>
                    <button type="button" onClick={() => quitarItem(idx)} className="text-slate-400 hover:text-red-600 transition-colors p-0.5">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => incrementarCantidad(idx, -1)}
                        className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors">
                        <Minus size={14} />
                      </button>
                      <input type="number" min="0.01" step="0.01" value={it.cantidad}
                        onChange={(e) => actualizarCantidad(idx, e.target.value)}
                        className="w-14 text-center text-sm border border-slate-200 rounded-md py-1"
                      />
                      <button type="button" onClick={() => incrementarCantidad(idx, 1)}
                        className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {formatoLempiras(Number(it.cantidad) * Number(it.precio_unitario || 0))}
                    </p>
                  </div>
                  {exceeds && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertTriangle size={12} /> Excede stock ({stock} disp.)
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Cart footer */}
          <div className="shrink-0 border-t border-slate-200 bg-white p-4 space-y-3">
            {invalidStockItems.length > 0 && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertTriangle size={12} /> {invalidStockItems.length} producto(s) exceden stock
              </p>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Total</span>
              <span className="text-2xl font-bold text-slate-900">{formatoLempiras(total)}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setItemsForm([])} disabled={loading || itemsForm.length === 0}>
                Limpiar
              </Button>
              <Button variant="primary" size="lg" className="flex-2" onClick={abrirPago}
                disabled={loading || itemsForm.length === 0 || invalidStockItems.length > 0}>
                {loading ? 'Procesando...' : 'Cobrar'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <PaymentModal open={modalPago} total={total} loading={loading}
        title="Cobro" confirmText="Confirmar pago"
        onClose={() => setModalPago(false)} onConfirm={confirmarPago}
      />
    </div>
  );
}
