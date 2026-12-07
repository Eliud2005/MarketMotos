// src/app/admin/talleres/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';

export const metadata = { title: 'Talleres' };
export const dynamic = 'force-dynamic';

export default async function AdminTalleresPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin/talleres');
  if (session.role !== 'admin' && session.role !== 'superadmin') {
    redirect('/perfil');
  }

  await dbConnect();

  const scope = session.role === 'superadmin' ? null : session.managedMunicipalities;
  const filter: Record<string, unknown> = {};
  if (scope) filter.municipality = { $in: scope };

  const talleres = await Workshop.find(filter)
    .sort({ isActive: -1, isVerified: -1, name: 1 })
    .lean();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/admin"
        className="text-sm text-orange-600 hover:underline mb-4 inline-block"
      >
        ← Volver al panel
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Talleres</h1>
          <p className="text-sm text-gray-500 mt-1">
            {talleres.length} taller{talleres.length === 1 ? '' : 'es'} registrado
            {talleres.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link
          href="/admin/talleres/nuevo"
          className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
        >
          + Nuevo taller
        </Link>
      </div>

      {talleres.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm mb-3">
            Aun no hay talleres registrados.
          </p>
          <Link
            href="/admin/talleres/nuevo"
            className="inline-block rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            Crear el primer taller
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {talleres.map((t) => (
            <div
              key={t._id.toString()}
              className="rounded-lg border border-gray-200 bg-white p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  {t.isVerified && (
                    <span className="rounded-full bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5">
                      Verificado
                    </span>
                  )}
                  {!t.isActive && (
                    <span className="rounded-full bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-0.5">
                      Inactivo
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t.municipality} · {t.address}
                </p>
                <p className="text-xs text-gray-500">
                  Tel: {t.phone} · WhatsApp: {t.whatsapp}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t.services.length} servicios · {t.horario}
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Link
                  href={`/admin/talleres/${t._id.toString()}/editar`}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}