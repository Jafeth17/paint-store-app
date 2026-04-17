import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { listar as listarProductos } from '../api/productos';
import { listar as listarCategorias } from '../api/categorias';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';

const COLORES_CATEGORIA = [
  'bg-emerald-600',
  'bg-sky-600',
  'bg-teal-700',
  'bg-amber-600',
  'bg-rose-600',
  'bg-amber-500',
  'bg-indigo-600',
  'bg-slate-700',
  'bg-orange-600',
  'bg-cyan-600',
];

/** Icono por nombre de categoría (Maderas, Automotriz, etc.) */
const ICONOS_POR_CATEGORIA = {
  maderas: '🪵',
  madera: '🪵',
  tintes: '🎨',
  poliéster: '🎨',
  poliester: '🎨',
  fondos: '🖌️',
  acabados: '🖌️',
  arquitectónico: '🏠',
  arquitectonico: '🏠',
  colonial: '🏛️',
  industria: '🏭',
  industrial: '🏭',
  automotriz: '🚗',
  clears: '✨',
  accesorios: '📦',
  complementos: '🔧',
  impermeables: '💧',
  default: '📋',
};

function iconoParaCategoria(nombre) {
  if (!nombre) return ICONOS_POR_CATEGORIA.default;
  const n = String(nombre).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [key, icon] of Object.entries(ICONOS_POR_CATEGORIA)) {
    if (key !== 'default' && n.includes(key)) return icon;
  }
  return ICONOS_POR_CATEGORIA.default;
}

function PlaceholderImagen({ className }) {
  return (
    <div
      className={`flex items-center justify-center bg-slate-200 text-slate-400 ${className}`}
      aria-hidden
    >
      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    </div>
  );
}

export default function Productos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriaParam = searchParams.get('categoria');
  const buscarParam = searchParams.get('buscar') ?? '';

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buscar, setBuscar] = useState(buscarParam);

  const enVistaLista = Boolean(categoriaParam || buscarParam);

  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    if (!enVistaLista) {
      setProductos([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const params = {};
    if (categoriaParam) params.categoria = Number(categoriaParam);
    if (buscarParam.trim()) params.buscar = buscarParam.trim();
    listarProductos(params)
      .then(setProductos)
      .catch((err) => {
        setError(err.message);
        setProductos([]);
      })
      .finally(() => setLoading(false));
  }, [categoriaParam, buscarParam, enVistaLista]);

  const irACategoria = (id) => {
    setSearchParams({ categoria: String(id) });
  };

  const buscarGlobal = (e) => {
    e.preventDefault();
    const q = buscar.trim();
    if (q) setSearchParams({ buscar: q });
    else setSearchParams({});
  };

  const volverACategorias = () => {
    setSearchParams({});
    setBuscar('');
  };

  const categoriaSeleccionada = categorias.find((c) => String(c.id) === categoriaParam);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        {enVistaLista && (
          <button
            type="button"
            onClick={volverACategorias}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <span>←</span>
            <span>Volver a categorías</span>
          </button>
        )}
      </div>

      <form onSubmit={buscarGlobal} className="max-w-xl">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar productos por nombre o código"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-sky-600"
            aria-label="Buscar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </form>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {!enVistaLista && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Seleccione una categoría</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {categorias.filter((c) => c.activo !== false).map((cat, i) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => irACategoria(cat.id)}
                className={`${COLORES_CATEGORIA[i % COLORES_CATEGORIA.length]} text-white rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:opacity-90 transition-opacity min-h-[120px]`}
              >
                <span className="text-3xl">{iconoParaCategoria(cat.nombre)}</span>
                <span className="font-semibold text-center text-sm uppercase tracking-wide">
                  {cat.nombre}
                </span>
              </button>
            ))}
          </div>
          {categorias.length === 0 && !loading && (
            <p className="text-slate-500">No hay categorías disponibles</p>
          )}
        </div>
      )}

      {enVistaLista && (
        <>
          {categoriaSeleccionada && (
            <h2 className="text-lg font-semibold text-slate-800">
              Productos: {categoriaSeleccionada.nombre}
            </h2>
          )}
          {buscarParam && !categoriaSeleccionada && (
            <h2 className="text-lg font-semibold text-slate-800">
              Resultados para &quot;{buscarParam}&quot;
            </h2>
          )}
          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-10 w-10" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productos.map((p) => (
                <Card
                  key={p.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
                  onClick={() => navigate(`/productos/${p.id}`)}
                >
                  <PlaceholderImagen className="aspect-square w-full rounded-t-lg -mx-4 -mt-4 mb-4" />
                  <h3 className="font-semibold text-slate-800 line-clamp-2">{p.nombre}</h3>
                  <p className="text-sm text-slate-500 mt-1">{p.codigo ?? 'Sin código'}</p>
                </Card>
              ))}
            </div>
          )}
          {enVistaLista && !loading && productos.length === 0 && (
            <p className="text-slate-500 py-8">No se encontraron productos</p>
          )}
        </>
      )}
    </div>
  );
}
