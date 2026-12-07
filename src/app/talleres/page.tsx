// src/app/talleres/page.tsx
import { Suspense } from 'react';
import { WorkshopCard } from '@/components/talleres/WorkshopCard';
import { WorkshopFilters } from '@/components/talleres/WorkshopFilters';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Talleres aliados' };

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function TalleresPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const municipio = typeof params.municipio === 'string' ? params.municipio : '';
  const q = typeof params.q === 'string' ? params.q : '';

  await dbConnect();

  // Opciones para el filtro: todos los municipios con talleres activos
  const municipalities = await Workshop.distinct('municipality', { isActive: true });

  // Filtro principal
  const filter: Record<string, unknown> = { isActive: true };
  if (municipio) filter.municipality = municipio;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { address: { $regex: q, $options: 'i' } },
      { services: { $regex: q, $options: 'i' } },
    ];
  }

  const talleres = await Workshop.find(filter)
    .sort({ isVerified: -1, name: 1 })
    .lean();

  const hasFilters = Boolean(municipio || q);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Talleres aliados</h1>
        <p className="text-sm text-gray-500 mt-1">
          Puntos de Encuentro Seguro y validadores técnicos en Ocotlán de Morelos
          y alrededores.
        </p>
      </div>

      <Suspense fallback={<div className="h-12" />}>
        <WorkshopFilters municipalities={municipalities} />
      </Suspense>

      <div className="mt-6">
        <p className="text-sm text-gray-500 mb-4">
          {talleres.length === 0
            ? hasFilters
              ? 'No se encontraron talleres con esos filtros'
              : 'Aún no hay talleres registrados'
            : `${talleres.length} taller${talleres.length === 1 ? '' : 'es'} disponible${talleres.length === 1 ? '' : 's'}`}
        </p>

        {talleres.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-500 text-sm">
              {hasFilters
                ? 'Prueba quitando algún filtro.'
                : 'Aún no hay talleres registrados.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {talleres.map((t) => (
              <WorkshopCard
                key={t._id.toString()}
                workshop={{
                  _id: t._id.toString(),
                  name: t.name,
                  municipality: t.municipality,
                  address: t.address,
                  services: t.services ?? [],
                  isVerified: t.isVerified,
                  location: t.location,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}