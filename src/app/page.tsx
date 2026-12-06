// src/app/page.tsx
import { MotoCard } from '@/components/motos/MotoCard';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';

export const revalidate = 30;

export default async function Home() {
  await dbConnect();

  const motos = await Moto.find({ saleStatus: 'available' })
    .sort({ createdAt: -1 })
    .limit(24)
    .lean();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Motos disponibles</h1>
        <p className="text-sm text-gray-500">
          {motos.length === 0
            ? 'Aún no hay motos publicadas'
            : `${motos.length} moto${motos.length === 1 ? '' : 's'} en venta`}
        </p>
      </div>

      {motos.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm">
            No hay motos publicadas todavía. ¡Sé el primero en publicar!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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