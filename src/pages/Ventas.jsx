import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listar } from '../api/ventas';
import { listar as listarClientes } from '../api/clientes';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';
import { formatoLempiras } from '../utils/formatoMoneda';
import { useAuth } from '../context/AuthContext';
import { listar as listarSucursales } from '../api/sucursales';
import { Receipt, Eye } from 'lucide-react';

export default function Ventas() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroCliente, setFiltroCliente] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [clientes, setClientes] = useState([]);
  const [sucursales, setSucursales] = useState([]);

  const cargar = () => {
    setLoading(true);
    const filtros = {};
    if (filtroCliente) filtros.cliente_id = filtroCliente;
    if (filtroFecha) filtros.fecha = filtroFecha;
    if (esAdmin && filtroSucursal) filtros.sucursal_id = filtroSucursal;
    listar(filtros)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [filtroCliente, filtroFecha, filtroSucursal, esAdmin]);
  useEffect(() => {
    listarClientes().then(setClientes).catch(() => setClientes([]));
  }, []);
  useEffect(() => {
    if (!esAdmin) {
      setFiltroSucursal('');
      return;
    }
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, [esAdmin]);

  const {
    paginatedData,
    totalItems,
    currentPage,
    pageSize,
    setPage,
    setPageSize,
  } = usePagination(items, 10);

  const columns = [
    { key: 'id', label: 'ID', render: (v) => v },
    {
      key: 'Cliente',
      label: 'Cliente',
      render: (v) => v?.nombre ?? '-',
    },
    {
      key: 'Sucursal',
      label: 'Sucursal',
      render: (v) => v?.nombre ?? '-',
    },
    { key: 'fecha', label: 'Fecha' },
    { key: 'total', label: 'Total', render: (v) => formatoLempiras(v) },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <Link
          to={`/ventas/${row.id}`}
          className="inline-flex items-center gap-1.5 text-sky-600 hover:text-sky-700 font-medium text-sm"
        >
          <Eye size={14} />
          Ver
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Ventas" icon={Receipt}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Cliente:</label>
            <select
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Todos</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Fecha:</label>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          {esAdmin && (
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
          <>
            <Table
              columns={columns}
              data={paginatedData}
              emptyMessage="No hay ventas"
            />
            {items.length > 0 && (
              <Pagination
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </>
        )}
      </Card>
    </div>
  );
}
