// src/app/page.tsx
import { Suspense } from 'react';
import { MotoCard } from '@/components/motos/MotoCard';
import { MotoFilters } from '@/components/motos/MotoFilters';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;

  const municipio = typeof params.municipio === 'string' ? params.municipio : '';
  const marca = typeof params.marca === 'string' ? params.marca : '';
  const precio = typeof params.precio === 'string' ? params.precio : '';
  const orden = typeof params.orden === 'string' ? params.orden : '';

  await dbConnect();

  const [brands, municipalities] = await Promise.all([
    Moto.distinct('brand', { saleStatus: 'available' }),
    Moto.distinct('municipality', { saleStatus: 'available' }),
  ]);

  const filter: Record<string, unknown> = { saleStatus: 'available' };
  if (municipio) filter.municipality = municipio;
  if (marca) filter.brand = marca;

  if (precio) {
    const [minStr, maxStr] = precio.split('-');
    const priceFilter: { $gte?: number; $lt?: number } = {};
    if (minStr) priceFilter.$gte = Number(minStr);
    if (maxStr) priceFilter.$lt = Number(maxStr);
    if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;
  }

  let sortBy: Record<string, 1 | -1> = { createdAt: -1 };
  if (orden === 'price-asc') sortBy = { price: 1 };
  else if (orden === 'price-desc') sortBy = { price: -1 };
  else if (orden === 'year-desc') sortBy = { year: -1 };

  const motos = await Moto.find(filter).sort(sortBy).limit(48).lean();

  const hasFilters = Boolean(municipio || marca || precio || orden);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Motos disponibles</h1>
        <p className="text-sm text-gray-500 mt-1">
          {motos.length === 0
            ? hasFilters
              ? 'No se encontraron motos con esos filtros'
              : 'Aún no hay motos publicadas'
            : `${motos.length} moto${motos.length === 1 ? '' : 's'} en venta`}
          {hasFilters && motos.length > 0 && (
            <span className="ml-2 text-orange-600 font-medium">· Filtros activos</span>
          )}
        </p>
      </div>

      <Suspense fallback={<div className="h-[88px]" />}>
        <MotoFilters brands={brands} municipalities={municipalities} />
      </Suspense>

      {motos.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm">
            {hasFilters
              ? 'No hay motos con esos filtros. Prueba quitando alguno.'
              : 'No hay motos publicadas todavía. ¡Sé el primero en publicar!'}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {motos.map((moto) => (
            <MotoCard
              key={moto._id.toString()}
              moto={{
                _id: moto._id.toString(),
                brand: moto.brand,
                model: moto.model,
                year: moto.year,
                price: moto.price,
                mileage: moto.mileage,
                engineCc: moto.engineCc,
                municipality: moto.municipality,
                images: moto.images ?? [],
                verification: {
                  isVerified: moto.verification?.isVerified ?? false,
                  badge: moto.verification?.badge ?? null,
                },
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}