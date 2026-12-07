// src/components/mecanico/VerificationForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const CHECKS = [
  { key: 'goodCondition', label: 'Estado general bueno' },
  { key: 'engineOk', label: 'Motor en buen estado' },
  { key: 'brakesOk', label: 'Frenos funcionando' },
  { key: 'tiresOk', label: 'Llantas en buen estado' },
  { key: 'lightsAndElectricalOk', label: 'Luces y sistema electrico OK' },
] as const;

type CheckKey = (typeof CHECKS)[number]['key'];

export function VerificationForm({ motoId }: { motoId: string }) {
  const router = useRouter();
  const [checks, setChecks] = useState<Record<CheckKey, boolean>>({
    goodCondition: true, engineOk: true, brakesOk: true,
    tiresOk: true, lightsAndElectricalOk: true,
  });
  const [observations, setObservations] = useState('');
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!observations.trim()) { setError('Las observaciones son obligatorias'); return; }
    if (decision === 'rejected' && !rejectionReason.trim()) {
      setError('Debes indicar el motivo del rechazo'); return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/verificaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motoId, decision,
          inspectionForm: { ...checks, observations },
          rejectionReason: decision === 'rejected' ? rejectionReason : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) { setError(data.error || 'Error al emitir'); return; }
      router.push('/mecanico');
      router.refresh();
    } catch {
      setError('Error de conexion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold text-gray-900 mb-3">Inspeccion tecnica</legend>
        <div className="space-y-2">
          {CHECKS.map((c) => (
            <label key={c.key} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={checks[c.key]}
                onChange={(e) => setChecks((prev) => ({ ...prev, [c.key]: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-sm text-gray-900">{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observaciones <span className="text-red-500">*</span>
        </label>
        <textarea
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          required rows={4} maxLength={1000}
          placeholder="Describe el estado general..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-gray-900 mb-3">Decision</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-colors ${decision === 'approved' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <input type="radio" name="decision" value="approved" checked={decision === 'approved'} onChange={() => setDecision('approved')} className="sr-only" />
            <p className="font-semibold text-sm text-green-800">Aprobar</p>
            <p className="text-xs text-gray-600 mt-1">Emitir insignia</p>
          </label>
          <label className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-colors ${decision === 'rejected' ? 'border-red-600 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <input type="radio" name="decision" value="rejected" checked={decision === 'rejected'} onChange={() => setDecision('rejected')} className="sr-only" />
            <p className="font-semibold text-sm text-red-800">Rechazar</p>
            <p className="text-xs text-gray-600 mt-1">No cumple</p>
          </label>
        </div>
      </fieldset>

      {decision === 'rejected' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Motivo del rechazo <span className="text-red-500">*</span>
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required rows={3} maxLength={500}
            placeholder="Ej. Frenos en mal estado..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
          />
        </div>
      )}

      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className={`w-full rounded-lg px-4 py-3 text-white font-medium disabled:opacity-50 transition-colors ${decision === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
      >
        {loading ? 'Procesando...' : decision === 'approved' ? 'Emitir verificacion' : 'Rechazar verificacion'}
      </button>
    </form>
  );
}