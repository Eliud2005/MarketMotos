// src/components/mecanico/MecanicoSearch.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  _id: string;
  brand: string;
  model: string;
  year: number;
  plateNumber: string;
  identificationNumber: string;
  sellerName: string;
  municipality: string;
  isVerified: boolean;
}

export function MecanicoSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (query.trim().length < 5) {
      setError('Ingresa al menos 5 caracteres de la placa o NIV');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/mecanico/buscar?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'No se encontro la moto');
        return;
      }
      setResult(data.moto);
    } catch {
      setError('Error de conexion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          placeholder="Ej: 78XYZ9 o 9C2KC2200NR001234"
          required
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-orange-600 px-5 py-2 text-white font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors"
        >
          {loading ? '...' : 'Buscar'}
        </button>
      </form>

      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      {result && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <p className="text-xs text-orange-700 font-semibold mb-2">¿Es esta la moto?</p>
          <p className="font-semibold text-gray-900">
            {result.brand} {result.model} {result.year}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            Placa: {result.plateNumber} · NIV: {result.identificationNumber}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            Vendedor: {result.sellerName} · {result.municipality}
          </p>
          {result.isVerified && (
            <p className="text-xs text-green-700 mt-1">Esta moto ya esta verificada</p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => router.push(`/mecanico/verificar/${result._id}`)}
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
            >
              Verificar esta moto
            </button>
            <button
              type="button"
              onClick={() => { setResult(null); setQuery(''); }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}