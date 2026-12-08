// src/app/admin/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { Moto } from '@/models/Moto';
import { Report } from '@/models/Report';

export const metadata = { title: 'Panel del administrador' };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin');
  if (session.role !== 'admin' && session.role !== 'superadmin') redirect('/perfil');

  await dbConnect();

  const isSuperAdmin = session.role === 'superadmin';
  const scope = isSuperAdmin ? null : session.managedMunicipalities;
  const municipalityFilter = scope ? { municipality: { $in: scope } } : {};

  const [talleres, talleresVerificados, motos, usuarios, reportesAbiertos] =
    await Promise.all([
      Workshop.countDocuments({ ...municipalityFilter }),
      Workshop.countDocuments({ ...municipalityFilter, isVerified: true }),
      Moto.countDocuments({ ...municipalityFilter }),
      User.countDocuments(
        scope ? { municipality: { $in: scope }, isActive: true } : { isActive: true }
      ),
      Report.countDocuments({ ...municipalityFilter, status: 'open' }),
    ]);

  // Stats por municipio (solo para superadmin)
  let municipiosStats: Array<{
    municipality: string;
    talleres: number;
    talleresVerificados: number;
    motos: number;
    usuarios: number;
  }> = [];

  if (isSuperAdmin) {
    const [talleresPorMuni, motosPorMuni, usuariosPorMuni] = await Promise.all([
      Workshop.aggregate([
        { $group: { _id: '$municipality', total: { $sum: 1 }, verificados: { $sum: { $cond: ['$isVerified', 1, 0] } } } },
      ]),
      Moto.aggregate([{ $group: { _id: '$municipality', total: { $sum: 1 } } }]),
      User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$municipality', total: { $sum: 1 } } },
      ]),
    ]);

    const allMunicipalities = new Set<string>();
    talleresPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));
    motosPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));
    usuariosPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));

    const talleresMap = new Map(talleresPorMuni.map((m) => [m._id, m]));
    const motosMap = new Map(motosPorMuni.map((m) => [m._id, m]));
    const usuariosMap = new Map(usuariosPorMuni.map((m) => [m._id, m]));

    municipiosStats = Array.from(allMunicipalities)
      .map((municipality) => ({
        municipality,
        talleres: (talleresMap.get(municipality)?.total as number) ?? 0,
        talleresVerificados: (talleresMap.get(municipality)?.verificados as number) ?? 0,
        motos: (motosMap.get(municipality)?.total as number) ?? 0,
        usuarios: (usuariosMap.get(municipality)?.total as number) ?? 0,
      }))
      .sort((a, b) => b.motos + b.talleres - (a.motos + a.talleres));
  }

  const cards = [
    {
      href: '/admin/talleres',
      title: 'Talleres',
      value: talleres,
      sub: `${talleresVerificados} verificados`,
      color: 'orange',
    },
    {
      href: '/admin/motos',
      title: 'Motos',
      value: motos,
      sub: 'En el catalogo',
      color: 'blue',
    },
    {
      href: '/admin/usuarios',
      title: 'Usuarios',
      value: usuarios,
      sub: 'Activos',
      color: 'green',
    },
    {
      href: '/admin/reportes',
      title: 'Reportes',
      value: reportesAbiertos,
      sub: reportesAbiertos === 0 ? 'Sin pendientes' : 'Requieren atencion',
      color: reportesAbiertos > 0 ? 'red' : 'gray',
    },
  ];

  const colorClass: Record<string, string> = {
    orange: 'border-orange-200 bg-orange-50 text-orange-700',
    blue: 'border-blue-200 bg-blue-50 text-blue-700',
    green: 'border-green-200 bg-green-50 text-green-700',
    red: 'border-red-200 bg-red-50 text-red-700',
    gray: 'border-gray-200 bg-gray-50 text-gray-700',
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel del administrador</h1>
        <p className="text-sm text-gray-500 mt-1">
          {isSuperAdmin
            ? `Acceso global · ${municipiosStats.length} municipio${municipiosStats.length === 1 ? '' : 's'} con actividad`
            : `Administrando: ${session.managedMunicipalities.join(', ')}`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className={`rounded-lg border p-4 hover:shadow-md transition-shadow ${colorClass[c.color]}`}
          >
            <p className="text-xs font-semibold uppercase opacity-80">{c.title}</p>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
            <p className="text-xs mt-0.5 opacity-80">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Municipios (solo superadmin) */}
      {isSuperAdmin && municipiosStats.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Municipios</h2>
              <p className="text-xs text-gray-500">
                Actividad por municipio en toda la plataforma
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {municipiosStats.map((m) => (
              <Link
                key={m.municipality}
                href={`/admin/municipios/${encodeURIComponent(m.municipality)}`}
                className="group rounded-xl border border-gray-200 bg-white p-4 hover:shadow-lg hover:border-blue-200 transition-all"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="font-semibold text-sm text-gray-900 group-hover:text-blue-600 transition-colors">
                    {m.municipality}
                  </h3>
                  <span className="text-blue-600 font-bold text-sm">→</span>
                </div>

                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-gray-500">Talleres</dt>
                    <dd className="font-bold text-gray-900 text-lg">{m.talleres}</dd>
                    {m.talleresVerificados > 0 && (
                      <dd className="text-green-600 text-xs">
                        {m.talleresVerificados} ✓
                      </dd>
                    )}
                  </div>
                  <div>
                    <dt className="text-gray-500">Motos</dt>
                    <dd className="font-bold text-gray-900 text-lg">{m.motos}</dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Usuarios</dt>
                    <dd className="font-bold text-gray-900 text-lg">{m.usuarios}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Acciones rapidas</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/talleres/nuevo"
            className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            + Nuevo taller
          </Link>
          <Link
            href="/admin/talleres"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Gestionar talleres
          </Link>
        </div>
      </section>
    </main>
  );
}