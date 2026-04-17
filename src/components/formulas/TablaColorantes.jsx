/**
 * Tabla de colorantes según ESTRUCTURA_EXCEL_PINTURAS_SW
 * Columnas: COLOR NAME | BASE / COLORANTE | ONE QUART (OZ, 32s, 64s, 128s) | ONE GALLON | FIVE GALLON
 */

function formatPresentacion(p) {
  if (!p) return '-';
  const vals = [p.oz ?? 0, p['32s'] ?? 0, p['64s'] ?? 0, p['128s'] ?? 0];
  return vals.join(', ');
}

export default function TablaColorantes({ formula }) {
  const colorantes = formula?.colorantes ?? [];
  const nombreColor = formula?.nombre_color ?? '';
  const codigoSw = formula?.codigo_sw ?? '';
  const base = formula?.base ?? '';
  const observacion = formula?.observacion;
  const filaPrincipal = `${nombreColor} ${codigoSw}`;

  if (colorantes.length === 0) {
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                COLOR NAME
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                BASE / COLORANTE
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                ONE QUART (OZ, 32s, 64s, 128s)
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                ONE GALLON
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                FIVE GALLON
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                No hay colorantes
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead>
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
              COLOR NAME
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
              BASE / COLORANTE
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
              ONE QUART (OZ, 32s, 64s, 128s)
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
              ONE GALLON
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
              FIVE GALLON
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {/* Fila base */}
          <tr>
            <td className="px-3 py-2 font-medium text-slate-800">{filaPrincipal}</td>
            <td className="px-3 py-2 text-slate-700">{base}</td>
            <td colSpan={3} className="px-3 py-2 text-slate-400">—</td>
          </tr>
          {/* Filas colorantes */}
          {colorantes.map((c) => (
            <tr key={c.id}>
              <td className="px-3 py-2 text-slate-400"></td>
              <td className="px-3 py-2 text-slate-700">
                {c.nombre} ({c.codigo})
              </td>
              <td className="px-3 py-2 text-slate-700 font-mono">
                {formatPresentacion(c.presentaciones?.quart)}
              </td>
              <td className="px-3 py-2 text-slate-700 font-mono">
                {formatPresentacion(c.presentaciones?.gallon)}
              </td>
              <td className="px-3 py-2 text-slate-700 font-mono">
                {formatPresentacion(c.presentaciones?.five_gallon)}
              </td>
            </tr>
          ))}
          {/* Observación */}
          {observacion && (
            <tr>
              <td colSpan={5} className="px-3 py-3 bg-amber-50 text-amber-800 text-sm border-t border-amber-200">
                <strong>Observación:</strong> {observacion}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
