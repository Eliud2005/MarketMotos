// src/components/motos/MyMotoCard.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatPrice, formatMileage } from '@/lib/format';

interface Moto {
  _id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  images: string[];
  saleStatus: 'draft' | 'available' | 'sold' | 'paused';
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

export function MyMotoCard({ moto }: { moto: Moto }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const title = `${moto.brand} ${moto.model} ${moto.year}`;
  const status = STATUS_LABEL[moto.saleStatus];

  async function action(name: string, endpoint: 'action' | 'delete') {
    setError(null);
    setLoading(name);
    try {
      let res: Response;
      if (endpoint === 'delete') {
        if (!confirm(`¿Eliminar "${title}"? Esta accion no se puede deshacer.`)) {
          setLoading(null);
          return;
        }
        res = await fetch(`/api/motos/${moto._id}`, { method: 'DELETE' });
      } else {
        res = await fetch(`/api/motos/${moto._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: name }),
        });
      }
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
                {formatMileage(moto.mileage)}
              </p>
            </div>
            <span
              className={`rounded-full text-xs font-semibold px-2 py-0.5 whitespace-nowrap ${status.className}`}
            >
              {status.label}
            </span>
          </div>
          <p className="text-lg font-bold text-orange-600 mt-1">
            {formatPrice(moto.price)}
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
          href={`/motos/${moto._id}/editar`}
          className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Editar
        </Link>

        {moto.saleStatus === 'available' && (
          <>
            <button
              type="button"
              onClick={() => action('mark_sold', 'action')}
              disabled={loading !== null}
              className="rounded-md bg-green-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {loading === 'mark_sold' ? '…' : 'Marcar vendida'}
            </button>
            <button
              type="button"
              onClick={() => action('pause', 'action')}
              disabled={loading !== null}
              className="rounded-md border border-yellow-300 bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-800 hover:bg-yellow-100 disabled:opacity-50"
            >
              {loading === 'pause' ? '…' : 'Pausar'}
            </button>
          </>
        )}

        {(moto.saleStatus === 'paused' || moto.saleStatus === 'draft') && (
          <button
            type="button"
            onClick={() => action('reactivate', 'action')}
            disabled={loading !== null}
            className="rounded-md bg-orange-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {loading === 'reactivate' ? '…' : 'Publicar'}
          </button>
        )}

        <button
          type="button"
          onClick={() => action('delete', 'delete')}
          disabled={loading !== null}
          className="ml-auto rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          {loading === 'delete' ? '…' : 'Eliminar'}
        </button>
      </div>
    </div>
  );
}