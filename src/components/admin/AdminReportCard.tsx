// src/components/admin/AdminReportCard.tsx
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Report {
  _id: string;
  category: string;
  reason: string;
  description: string;
  status: string;
  priority: string;
  municipality: string;
  createdAt: string;
  adminResolutionNotes: string | null;
  resolvedAt: string | null;
  reporterName: string;
  motoTitle: string | null;
}

const CATEGORY_LABEL: Record<string, string> = {
  mechanical_issue: 'Falla mecánica',
  verification_fraud: 'Fraude de verificación',
  misrepresentation: 'Anuncio engañoso',
  no_show: 'No se presentó',
  harassment: 'Acoso',
  other: 'Otro',
};

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  open: { label: 'Abierto', className: 'bg-yellow-100 text-yellow-800' },
  in_review: { label: 'En revisión', className: 'bg-blue-100 text-blue-800' },
  resolved_favor_reporter: {
    label: 'A favor del reportante',
    className: 'bg-green-100 text-green-800',
  },
  resolved_favor_reported: {
    label: 'A favor del reportado',
    className: 'bg-red-100 text-red-800',
  },
  resolved_neutral: {
    label: 'Resuelto neutral',
    className: 'bg-gray-100 text-gray-700',
  },
  dismissed: { label: 'Descartado', className: 'bg-gray-100 text-gray-500' },
};

const PRIORITY_LABEL: Record<string, { label: string; className: string }> = {
  low: { label: 'Baja', className: 'bg-gray-100 text-gray-600' },
  normal: { label: 'Normal', className: 'bg-blue-100 text-blue-700' },
  high: { label: 'Alta', className: 'bg-orange-100 text-orange-800' },
  urgent: { label: 'Urgente', className: 'bg-red-100 text-red-800' },
};

export function AdminReportCard({
  report,
  canResolve,
}: {
  report: Report;
  canResolve: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResolveForm, setShowResolveForm] = useState(false);
  const [newStatus, setNewStatus] = useState('resolved_neutral');
  const [notes, setNotes] = useState('');

  const status = STATUS_LABEL[report.status] ?? {
    label: report.status,
    className: 'bg-gray-100 text-gray-700',
  };
  const priority = PRIORITY_LABEL[report.priority] ?? PRIORITY_LABEL.normal;
  const category = CATEGORY_LABEL[report.category] ?? report.category;

  async function resolve() {
    setError(null);
    if (!notes.trim()) {
      setError('Debes escribir notas de resolución');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reportes/${report._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, adminResolutionNotes: notes }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error');
        return;
      }
      router.refresh();
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`rounded-full text-xs font-semibold px-2.5 py-1 ${priority.className}`}
            >
              {priority.label}
            </span>
            <span
              className={`rounded-full text-xs font-semibold px-2.5 py-1 ${status.className}`}
            >
              {status.label}
            </span>
            <span className="rounded-full bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1">
              {category}
            </span>
          </div>
          <span className="text-xs text-gray-500">
            {new Date(report.createdAt).toLocaleDateString('es-MX', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>

        <h3 className="font-semibold text-sm text-gray-900 mb-1">
          {report.reason}
        </h3>
        <p className="text-sm text-gray-700 whitespace-pre-line mb-3">
          {report.description}
        </p>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-500 mb-2">
          <div>
            <dt className="inline">Reportante: </dt>
            <dd className="inline text-gray-700 font-medium">
              {report.reporterName}
            </dd>
          </div>
          <div>
            <dt className="inline">Municipio: </dt>
            <dd className="inline text-gray-700 font-medium">
              {report.municipality}
            </dd>
          </div>
          {report.motoTitle && (
            <div className="sm:col-span-2">
              <dt className="inline">Moto: </dt>
              <dd className="inline text-gray-700 font-medium">
                {report.motoTitle}
              </dd>
            </div>
          )}
        </dl>

        {report.adminResolutionNotes && (
          <div className="mt-3 rounded-lg bg-green-50 border border-green-200 p-3">
            <p className="text-xs font-semibold text-green-800 mb-1">
              Resolución
            </p>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {report.adminResolutionNotes}
            </p>
            {report.resolvedAt && (
              <p className="text-xs text-gray-500 mt-1">
                Resuelto el{' '}
                {new Date(report.resolvedAt).toLocaleDateString('es-MX')}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="text-xs text-red-600 mt-2" role="alert">
            {error}
          </p>
        )}

        {showResolveForm && (
          <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Resultado
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm bg-white"
              >
                <option value="resolved_favor_reporter">
                  A favor del reportante
                </option>
                <option value="resolved_favor_reported">
                  A favor del reportado
                </option>
                <option value="resolved_neutral">Resolución neutral</option>
                <option value="dismissed">Descartar (sin acción)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Notas de resolución <span className="text-red-500">*</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={2000}
                required
                placeholder="Explica brevemente la decisión."
                className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resolve}
                disabled={loading}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Guardar resolución'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResolveForm(false);
                  setNotes('');
                  setError(null);
                }}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {canResolve &&
        (report.status === 'open' || report.status === 'in_review') &&
        !showResolveForm && (
          <div className="border-t border-gray-100 p-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setShowResolveForm(true)}
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
            >
              Resolver reporte
            </button>
          </div>
        )}
    </div>
  );
}