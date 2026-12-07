// src/components/talleres/WorkshopFilters.tsx
'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useState, useEffect } from 'react';

interface Props {
  municipalities: string[];
}

const INPUT_CLASS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

export function WorkshopFilters({ municipalities }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const currentMunicipality = searchParams.get('municipio') || '';

  // Debounce de búsqueda
  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (search.trim()) params.set('q', search.trim());
      else params.delete('q');
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onMunicipalityChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set('municipio', value);
      else params.delete('municipio');
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname, searchParams]
  );

  const hasFilters = Boolean(search || currentMunicipality);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, dirección o servicio..."
          aria-label="Buscar taller"
          className={INPUT_CLASS}
        />
        <select
          value={currentMunicipality}
          onChange={(e) => onMunicipalityChange(e.target.value)}
          aria-label="Filtrar por municipio"
          className={INPUT_CLASS}
        >
          <option value="">Todos los municipios</option>
          {municipalities.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setSearch('');
            router.push(pathname);
          }}
          className="text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline"
        >
          × Limpiar filtros
        </button>
      )}
    </div>
  );
}