// src/components/motos/MotoFilters.tsx
'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

interface Props {
  brands: string[];
  municipalities: string[];
}

const PRICE_RANGES = [
  { value: '', label: 'Precio: cualquiera' },
  { value: '0-20000', label: 'Hasta $20,000' },
  { value: '20000-40000', label: '$20,000 – $40,000' },
  { value: '40000-60000', label: '$40,000 – $60,000' },
  { value: '60000-', label: 'Más de $60,000' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Más recientes' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'year-desc', label: 'Año más reciente' },
];

const SELECT_CLASS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

export function MotoFilters({ brands, municipalities }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname, searchParams]
  );

  const current = (key: string) => searchParams.get(key) || '';

  const hasFilters = Boolean(
    current('municipio') || current('marca') || current('precio') || current('orden')
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select
          aria-label="Filtrar por municipio"
          value={current('municipio')}
          onChange={(e) => update('municipio', e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Todos los municipios</option>
          {municipalities.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por marca"
          value={current('marca')}
          onChange={(e) => update('marca', e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por rango de precio"
          value={current('precio')}
          onChange={(e) => update('precio', e.target.value)}
          className={SELECT_CLASS}
        >
          {PRICE_RANGES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Ordenar resultados"
          value={current('orden')}
          onChange={(e) => update('orden', e.target.value)}
          className={SELECT_CLASS}
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => router.push(pathname)}
          className="text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline"
        >
          × Limpiar filtros
        </button>
      )}
    </div>
  );
}