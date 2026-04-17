import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { buscar } from '../api/formulas';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';

export default function Formulas() {
  const [formulas, setFormulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({ codigo: '', nombre: '' });
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filtros.codigo?.trim()) params.codigo = filtros.codigo.trim();
    if (filtros.nombre?.trim()) params.nombre = filtros.nombre.trim();
    buscar(params)
      .then(setFormulas)
      .catch((err) => {
        setError(err.message);
        setFormulas([]);
      })
      .finally(() => setLoading(false));
  }, [filtros]);

  const {
    paginatedData,
    totalItems,
    currentPage,
    pageSize,
    setPage,
    setPageSize,
  } = usePagination(formulas, 10);

  const columns = [
    { key: 'codigo_sw', label: 'Código SW' },
    { key: 'nombre_color', label: 'Nombre color' },
    { key: 'base', label: 'Base' },
    {
      key: 'SistemaFormula',
      label: 'Sistema',
      render: (_, row) => row.SistemaFormula?.nombre ?? '-',
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Fórmulas">
        <div className="flex flex-wrap gap-4 mb-6">
          <Input
            label="Código SW"
            placeholder="Ej: 0001"
            value={filtros.codigo}
            onChange={(e) => setFiltros((f) => ({ ...f, codigo: e.target.value }))}
          />
          <Input
            label="Nombre color"
            placeholder="Ej: silk"
            value={filtros.nombre}
            onChange={(e) => setFiltros((f) => ({ ...f, nombre: e.target.value }))}
          />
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
              onRowClick={(row) => navigate(`/formulas/${row.id}`)}
              emptyMessage="No se encontraron fórmulas"
            />
            {formulas.length > 0 && (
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
