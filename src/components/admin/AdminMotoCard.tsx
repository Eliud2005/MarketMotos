// src/components/admin/AdminMotoCard.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Moto {
  _id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  municipality: string;
  images: string[];
  saleStatus: 'draft' | 'available' | 'sold' | 'paused';
  verification: { isVerified: boolean };
  seller: { name: string; email: string };
}

const STATUS_LABEL: Record<
  Moto['saleStatus'],
  { label: string; className: string }
> = {
  available: { label: 'Publicada', className: 'bg-green-100 text-green-800' },
  sold: { label: 'Vendida', className: 'bg-gray-100 text-gray-700' },
  paused: { label: 'Pausada', className: 'bg-yellow-100 text-yellow-800' },
  draft: { label: 'Borrador', className: 'bg-gray-100 text-gray-500' },
};

export function AdminMotoCard({ moto }: { moto: Moto }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const title = `${moto.brand} ${moto.model} ${moto.year}`;
  const status = STATUS_LABEL[moto.saleStatus];

  async function action(name: string, endpoint: 'action' | 'delete') {
    setError(null);
    setLoading(name);

    let body: Record<string, unknown> = {};
    let method = 'PATCH';
    let url = `/api/admin/motos/${moto._id}`;

    if (endpoint === 'delete') {
      if (!confirm(`¿Eliminar "${title}"? Esta accion no se puede deshacer.`)) {
        setLoading(null);
        return;
      }
      method = 'DELETE';
    } else {
      body = { action: name };
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'PATCH' ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error');
        return;
      }
      router.refresh();
    } catch {
      setError('Error de conexion');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="flex gap-3 p-3">
        <Link
          href={`/motos/${moto._id}`}
          className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100"
        >
          {moto.images?.[0] ? (
            <Image
              src={moto.images[0]}
              alt={title}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-gray-400">
              Sin foto
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/motos/${moto._id}`}
                className="font-semibold text-sm text-gray-900 hover:text-orange-600 truncate block"
              >
                {title}
              </Link>
              <p className="text-xs text-gray-500 mt-0.5">
                {moto.municipality} · {moto.mileage.toLocaleString('es-MX')} km
              </p>
              <p className="text-xs text-gray-500 truncate">
                Vendedor: {moto.seller.name}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span
                className={`rounded-full text-xs font-semibold px-2 py-0.5 whitespace-nowrap ${status.className}`}
              >
                {status.label}
              </span>
              {moto.verification.isVerified && (
                <span className="rounded-full bg-green-600 text-white text-xs font-semibold px-2 py-0.5">
                  ✓ Verificada
                </span>
              )}
            </div>
          </div>
          <p className="text-lg font-bold text-orange-600 mt-1">
            ${moto.price.toLocaleString('es-MX')}
          </p>
        </div>
      </div>

      {error && (
        <p className="px-3 pb-2 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="border-t border-gray-100 p-2 flex flex-wrap gap-1.5">
        <Link
          href={`/motos/${moto._id}`}
          className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Ver
        </Link>

        {moto.saleStatus === 'available' && (
          <button
            type="button"
            onClick={() => action('pause', 'action')}
            disabled={loading !== null}
            className="rounded-md border border-yellow-300 bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-800 hover:bg-yellow-100 disabled:opacity-50"
          >
            {loading === 'pause' ? '...' : 'Pausar'}
          </button>
        )}

        {moto.saleStatus === 'paused' && (
          <button
            type="button"
            onClick={() => action('reactivate', 'action')}
            disabled={loading !== null}
            className="rounded-md bg-orange-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {loading === 'reactivate' ? '...' : 'Reactivar'}
          </button>
        )}

        <button
          type="button"
          onClick={() => action('delete', 'delete')}
          disabled={loading !== null}
          className="ml-auto rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          {loading === 'delete' ? '...' : 'Eliminar'}
        </button>
      </div>
    </div>
  );
}