// src/app/talleres/[id]/page.tsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';
import { User } from '@/models/User';

export default async function TallerDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await dbConnect();

  let taller;
  try {
    taller = await Workshop.findById(id).lean();
  } catch {
    notFound();
  }
  if (!taller || !taller.isActive) notFound();

  const mecanicos = await User.find({
    workshopId: taller._id,
    role: 'mechanic',
    isActive: true,
  })
    .select('firstName lastName')
    .lean();

  const [lng, lat] = taller.location.coordinates;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const waUrl = `https://wa.me/${taller.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hola, vi el taller ${taller.name} en MarketMotos y quiero informacion.`
  )}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/talleres"
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline mb-4"
      >
        ← Volver a talleres
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h1 className="text-2xl font-bold text-gray-900">{taller.name}</h1>
              {taller.isVerified && (
                <span className="rounded-full bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1 whitespace-nowrap">
                  ✓ Verificado
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {taller.municipality} · {taller.address}
            </p>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-500 text-xs">Telefono</dt>
                <dd className="font-medium text-gray-900">{taller.phone}</dd>
              </div>
              <div>
                <dt className="text-gray-500 text-xs">WhatsApp</dt>
                <dd className="font-medium text-gray-900">{taller.whatsapp}</dd>
              </div>
              <div>
                <dt className="text-gray-500 text-xs">Horario</dt>
                <dd className="font-medium text-gray-900">{taller.horario}</dd>
              </div>
              <div>
                <dt className="text-gray-500 text-xs">Municipio</dt>
                <dd className="font-medium text-gray-900">{taller.municipality}</dd>
              </div>
            </dl>
          </div>

          {taller.services && taller.services.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Servicios</h2>
              <div className="flex flex-wrap gap-2">
                {taller.services.map((s: string) => (
                  <span
                    key={s}
                    className="rounded-full bg-gray-100 text-gray-700 text-sm px-3 py-1"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {mecanicos.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">
                Mecanicos del taller
              </h2>
              <ul className="space-y-2">
                {mecanicos.map((m) => (
                  <li key={m._id.toString()} className="text-sm text-gray-700">
                    🔧 {m.firstName} {m.lastName}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Ubicacion</h2>
            <p className="text-sm text-gray-700 mb-3">{taller.address}</p>
            <iframe
              title={`Mapa de ${taller.name}`}
              src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`}
              className="w-full h-64 rounded-lg border border-gray-200"
              loading="lazy"
            />
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline"
            >
              Abrir en Google Maps →
            </a>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-3">
          <div className="rounded-lg border border-gray-200 bg-white p-5 lg:sticky lg:top-20">
            <h2 className="font-semibold text-gray-900 mb-3">
              Quieres verificar tu moto?
            </h2>
            <p className="text-xs text-gray-600 mb-4">
              Este taller es Punto de Encuentro Seguro y validador tecnico.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-green-600 px-4 py-3 text-white font-medium hover:bg-green-700 transition-colors mb-2"
            >
              Contactar por WhatsApp
            </a>
          
          </div>
        </div>
      </div>
    </main>
  );
}