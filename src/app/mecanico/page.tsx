// src/app/mecanico/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { VerificationRecord } from '@/models/VerificationRecord';
import { MecanicoSearch } from '@/components/mecanico/MecanicoSearch';

export const metadata = { title: 'Panel del mecanico' };
export const dynamic = 'force-dynamic';

export default async function MecanicoPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/mecanico');
  if (session.role !== 'mechanic') redirect('/perfil');

  await dbConnect();

  const [user, workshop, verificaciones] = await Promise.all([
    User.findById(session.userId).lean(),
    session.workshopId ? Workshop.findById(session.workshopId).lean() : Promise.resolve(null),
    VerificationRecord.find({ mechanicId: session.userId }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);

  if (!user || !workshop) redirect('/perfil');

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Panel del mecanico</h1>
            <p className="text-sm text-gray-600 mt-1">{user.firstName} {user.lastName} · {workshop.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{workshop.municipality}</p>
          </div>
          <span className="rounded-full bg-orange-100 text-orange-800 text-xs font-semibold px-2.5 py-1 whitespace-nowrap">MECHANIC</span>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Verificar una moto</h2>
        <p className="text-sm text-gray-600 mb-4">Busca por placa o NIV.</p>
        <MecanicoSearch />
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Mis verificaciones recientes</h2>
        {verificaciones.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
            <p className="text-sm text-gray-500">Aun no has emitido ninguna verificacion.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {verificaciones.map((v) => (
              <div key={v._id.toString()} className="rounded-lg border border-gray-200 bg-white p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/motos/${v.motorcycleId.toString()}`} className="font-semibold text-sm text-gray-900 hover:text-orange-600 truncate block">
                    {v.brandSnapshot} {v.modelSnapshot} {v.yearSnapshot}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">Placa: {v.plateNumberSnapshot} · {v.municipality}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(v.verifiedAt ?? v.createdAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <span className={`rounded-full text-xs font-semibold px-2.5 py-1 whitespace-nowrap ${v.status === 'approved' ? 'bg-green-100 text-green-800' : v.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700'}`}>
                  {v.status === 'approved' ? 'Aprobada' : v.status === 'rejected' ? 'Rechazada' : v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}