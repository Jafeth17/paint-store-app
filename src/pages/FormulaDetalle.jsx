import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerPorId } from '../api/formulas';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import TablaColorantes from '../components/formulas/TablaColorantes';
import Spinner from '../components/ui/Spinner';

export default function FormulaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formula, setFormula] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerPorId(id)
      .then(setFormula)
      .catch((err) => {
        setError(err.message);
        setFormula(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !formula) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error || 'Fórmula no encontrada'}</p>
        <Button variant="secondary" onClick={() => navigate('/formulas')}>
          Volver a fórmulas
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate('/formulas')}>
          ← Volver
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Nombre color</p>
            <p className="font-semibold text-slate-800">{formula.nombre_color}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Código SW</p>
            <p className="font-medium text-slate-700">{formula.codigo_sw}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Base</p>
            <p className="font-medium text-slate-700">{formula.base}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Sistema</p>
            <p className="font-medium text-slate-700">{formula.SistemaFormula?.nombre ?? '-'}</p>
          </div>
        </div>
      </Card>

      <Card title="Tabla de colorantes">
        <TablaColorantes formula={formula} />
      </Card>
    </div>
  );
}
