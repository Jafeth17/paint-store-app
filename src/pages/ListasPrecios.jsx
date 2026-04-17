import { useState, useEffect } from 'react';
import {
  listar,
  crear,
  actualizar,
  eliminar,
} from '../api/listasPrecios';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { BadgeDollarSign, Plus, Edit, Trash2 } from 'lucide-react';

export default function ListasPrecios() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formId, setFormId] = useState('');
  const [formNombre, setFormNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);

  const cargar = () => {
    setLoading(true);
    listar()
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, []);

  const abrirCrear = () => {
    setEditando(null);
    setFormId('');
    setFormNombre('');
    setModalAbierto(true);
  };

  const abrirEditar = (row) => {
    setEditando(row);
    setFormId(String(row.id));
    setFormNombre(row.nombre ?? '');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setFormId('');
    setFormNombre('');
  };

  const enviarForm = (e) => {
    e.preventDefault();
    if (!formNombre.trim()) return;
    setGuardando(true);
    setError('');
    if (editando) {
      actualizar(editando.id, { nombre: formNombre.trim() })
        .then(() => {
          cerrarModal();
          cargar();
        })
        .catch((err) => setError(err.message))
        .finally(() => setGuardando(false));
    } else {
      const id = parseInt(formId, 10);
      if (Number.isNaN(id) || id < 1) {
        setError('El ID debe ser un número positivo.');
        setGuardando(false);
        return;
      }
      crear({ id, nombre: formNombre.trim() })
        .then(() => {
          cerrarModal();
          cargar();
        })
        .catch((err) => setError(err.message))
        .finally(() => setGuardando(false));
    }
  };

  const ejecutarEliminar = () => {
    if (!confirmEliminar) return;
    eliminar(confirmEliminar.id)
      .then(() => { setConfirmEliminar(null); cargar(); })
      .catch((err) => setError(err.message));
  };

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
    { key: 'nombre', label: 'Nombre' },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={Edit} onClick={() => abrirEditar(row)}>
            Editar
          </Button>
          <Button variant="secondary" size="sm" icon={Trash2} onClick={() => setConfirmEliminar(row)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Listas de precios" icon={BadgeDollarSign}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Button icon={Plus} onClick={abrirCrear}>Nueva lista de precios</Button>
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
              emptyMessage="No hay listas de precios"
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

      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              {editando ? 'Editar lista de precios' : 'Nueva lista de precios'}
            </h3>
            <form onSubmit={enviarForm} className="space-y-4">
              {!editando && (
                <Input
                  label="ID (número)"
                  type="number"
                  min="1"
                  value={formId}
                  onChange={(e) => setFormId(e.target.value)}
                  required
                  autoFocus
                />
              )}
              <Input
                label="Nombre"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
                autoFocus={!!editando}
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarModal}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : editando ? 'Guardar' : 'Crear'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmEliminar}
        onClose={() => setConfirmEliminar(null)}
        onConfirm={ejecutarEliminar}
        title="Eliminar lista de precios"
        message={confirmEliminar ? `¿Eliminar la lista "${confirmEliminar.nombre}"? Solo es posible si no tiene precios asociados.` : ''}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
