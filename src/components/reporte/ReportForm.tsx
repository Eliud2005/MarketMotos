// src/components/reportes/ReportForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PROBLEM_CATEGORIES = [
  { value: 'mechanical_issue', label: 'Falla mecánica no declarada' },
  { value: 'verification_fraud', label: 'La insignia de verificación no corresponde' },
  { value: 'misrepresentation', label: 'La moto no es lo que dice el anuncio' },
  { value: 'no_show', label: 'El vendedor/comprador no se presentó' },
  { value: 'harassment', label: 'Acoso en la comunicación' },
  { value: 'other', label: 'Otro problema' },
];

const SUGGESTION_CATEGORIES = [
  { value: 'feature', label: 'Nueva función' },
  { value: 'improvement', label: 'Mejora de algo existente' },
  { value: 'design', label: 'Cambio de diseño o usabilidad' },
  { value: 'municipality', label: 'Sugerir nuevo municipio' },
  { value: 'other_suggestion', label: 'Otra sugerencia' },
];

interface Props {
  motoId?: string;
  motoTitle?: string;
  defaultMunicipality?: string;
}

type FormType = 'report' | 'suggestion';

export function ReportForm({ motoId, motoTitle, defaultMunicipality }: Props) {
  const router = useRouter();

  const [type, setType] = useState<FormType>('report');
  const [category, setCategory] = useState('mechanical_issue');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [municipality, setMunicipality] = useState(defaultMunicipality ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function switchType(newType: FormType) {
    setType(newType);
    setCategory(newType === 'report' ? 'mechanical_issue' : 'feature');
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (reason.trim().length < 5) {
      setError('El resumen debe tener al menos 5 caracteres');
      return;
    }

    const minDesc = type === 'report' ? 30 : 15;
    if (description.trim().length < minDesc) {
      setError(`La descripción debe tener al menos ${minDesc} caracteres`);
      return;
    }

    if (type === 'report' && !municipality.trim()) {
      setError('Indica el municipio donde ocurrió');
      return;
    }

    setLoading(true);
    try {
      // Mapeo: si es sugerencia, el backend la guarda como category 'other'
      // y priority 'low'. Si es reporte, usa la categoría seleccionada.
      const payload = {
        motoId: type === 'report' ? motoId ?? null : null,
        category: type === 'report' ? category : 'other',
        suggestionType: type === 'suggestion' ? category : null,
        reason: reason.trim(),
        description: description.trim(),
        municipality: municipality.trim() || 'No especificado',
        isSuggestion: type === 'suggestion',
      };

      const res = await fetch('/api/reportes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error al enviar');
        return;
      }
      setSuccess(true);
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <div className="text-4xl mb-3">✓</div>
        <h2 className="font-bold text-lg text-gray-900 mb-1">
          {type === 'report' ? 'Reporte enviado' : 'Sugerencia enviada'}
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          {type === 'report'
            ? 'Nuestro equipo revisará tu reporte a la brevedad. Gracias por ayudar a mantener MarketMotos seguro.'
            : 'Gracias por tu sugerencia. La revisaremos y, si la implementamos, te avisaremos.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            Volver al catálogo
          </button>
          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setReason('');
              setDescription('');
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Enviar otro
          </button>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

  const categories =
    type === 'report' ? PROBLEM_CATEGORIES : SUGGESTION_CATEGORIES;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Selector: Reporte vs Sugerencia */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
        <button
          type="button"
          onClick={() => switchType('report')}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            type === 'report'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          ⚠️ Reportar un problema
        </button>
        <button
          type="button"
          onClick={() => switchType('suggestion')}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            type === 'suggestion'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          💡 Sugerir una mejora
        </button>
      </div>

      {motoTitle && type === 'report' && (
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
          Reportando: <strong>{motoTitle}</strong>
        </div>
      )}

      <div>
        <label
          htmlFor="category"
          className="block text-sm font-medium mb-1 text-gray-700"
        >
          {type === 'report' ? 'Tipo de problema' : 'Tipo de sugerencia'}{' '}
          <span className="text-red-500">*</span>
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          className={inputClass}
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="reason"
          className="block text-sm font-medium mb-1 text-gray-700"
        >
          {type === 'report' ? 'Resumen del problema' : 'Título de la sugerencia'}{' '}
          <span className="text-red-500">*</span>
        </label>
        <input
          id="reason"
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
          maxLength={200}
          placeholder={
            type === 'report'
              ? 'Ej. La moto tenía insignia pero falla la transmisión'
              : 'Ej. Agregar filtro por cilindrada en el catálogo'
          }
          className={inputClass}
        />
        <p className="text-xs text-gray-500 mt-1">{reason.length}/200 caracteres</p>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium mb-1 text-gray-700"
        >
          {type === 'report' ? 'Descripción detallada' : 'Cuéntanos tu idea'}{' '}
          <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={5}
          maxLength={2000}
          placeholder={
            type === 'report'
              ? 'Cuéntanos qué pasó, cuándo, y cualquier detalle que ayude a investigar.'
              : 'Explica tu sugerencia y cómo mejoraría la plataforma.'
          }
          className={`${inputClass} resize-none`}
        />
        <p className="text-xs text-gray-500 mt-1">
          {description.length}/2000 caracteres (mínimo{' '}
          {type === 'report' ? 30 : 15})
        </p>
      </div>

      {type === 'report' && (
        <div>
          <label
            htmlFor="municipality"
            className="block text-sm font-medium mb-1 text-gray-700"
          >
            Municipio donde ocurrió <span className="text-red-500">*</span>
          </label>
          <input
            id="municipality"
            type="text"
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
            required
            placeholder="Ej. Ocotlán de Morelos"
            className={inputClass}
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-orange-600 px-4 py-3 text-white font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors"
      >
        {loading
          ? 'Enviando…'
          : type === 'report'
            ? 'Enviar reporte'
            : 'Enviar sugerencia'}
      </button>

      <p className="text-xs text-gray-500 text-center">
        {type === 'report'
          ? 'Tu reporte será revisado por el equipo de MarketMotos. No compartimos tu identidad con el reportado.'
          : 'Tu sugerencia será revisada por el equipo de MarketMotos.'}
      </p>
    </form>
  );
}