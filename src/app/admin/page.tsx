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

  // ============================================================
  // MÉTRICAS GLOBALES
  // ============================================================
  const [
    talleres,
    talleresVerificados,
    motos,
    motosDisponibles,
    motosVendidas,
    motosVerificadas,
    usuarios,
    usuariosNuevosMes,
    reportesAbiertos,
    reportesUrgentes,
    verificacionesMes,
  ] = await Promise.all([
    Workshop.countDocuments({ ...municipalityFilter }),
    Workshop.countDocuments({ ...municipalityFilter, isVerified: true }),
    Moto.countDocuments({ ...municipalityFilter }),
    Moto.countDocuments({ ...municipalityFilter, saleStatus: 'available' }),
    Moto.countDocuments({ ...municipalityFilter, saleStatus: 'sold' }),
    Moto.countDocuments({ ...municipalityFilter, 'verification.isVerified': true }),
    User.countDocuments(
      scope ? { municipality: { $in: scope }, isActive: true } : { isActive: true }
    ),
    User.countDocuments({
      ...(scope ? { municipality: { $in: scope } } : {}),
      isActive: true,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }),
    Report.countDocuments({ ...municipalityFilter, status: 'open' }),
    Report.countDocuments({
      ...municipalityFilter,
      status: 'open',
      priority: { $in: ['high', 'urgent'] },
    }),
    Moto.countDocuments({
      ...(scope ? { municipality: { $in: scope } } : {}),
      'verification.verifiedAt': { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }),
  ]);

  // ============================================================
  // STATS POR MUNICIPIO (solo superadmin)
  // ============================================================
  let municipiosStats: Array<{
    municipality: string;
    talleres: number;
    talleresVerificados: number;
    motos: number;
    motosDisponibles: number;
    usuarios: number;
    reportes: number;
    tasaVerificacion: number;
  }> = [];

  if (isSuperAdmin) {
    const [talleresPorMuni, motosPorMuni, usuariosPorMuni, reportesPorMuni] =
      await Promise.all([
        Workshop.aggregate([
          {
            $group: {
              _id: '$municipality',
              total: { $sum: 1 },
              verificados: { $sum: { $cond: ['$isVerified', 1, 0] } },
            },
          },
        ]),
        Moto.aggregate([
          {
            $group: {
              _id: '$municipality',
              total: { $sum: 1 },
              disponibles: {
                $sum: { $cond: [{ $eq: ['$saleStatus', 'available'] }, 1, 0] },
              },
              verificadas: {
                $sum: { $cond: ['$verification.isVerified', 1, 0] },
              },
            },
          },
        ]),
        User.aggregate([
          { $match: { isActive: true } },
          { $group: { _id: '$municipality', total: { $sum: 1 } } },
        ]),
        Report.aggregate([
          { $match: { status: 'open' } },
          { $group: { _id: '$municipality', total: { $sum: 1 } } },
        ]),
      ]);

    const allMunicipalities = new Set<string>();
    talleresPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));
    motosPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));
    usuariosPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));
    reportesPorMuni.forEach((m) => m._id && allMunicipalities.add(m._id));

    const talleresMap = new Map(talleresPorMuni.map((m) => [m._id, m]));
    const motosMap = new Map(motosPorMuni.map((m) => [m._id, m]));
    const usuariosMap = new Map(usuariosPorMuni.map((m) => [m._id, m]));
    const reportesMap = new Map(reportesPorMuni.map((m) => [m._id, m]));

    municipiosStats = Array.from(allMunicipalities)
      .map((municipality) => {
        const motosTotal = (motosMap.get(municipality)?.total as number) ?? 0;
        const motosVerif = (motosMap.get(municipality)?.verificadas as number) ?? 0;
        return {
          municipality,
          talleres: (talleresMap.get(municipality)?.total as number) ?? 0,
          talleresVerificados:
            (talleresMap.get(municipality)?.verificados as number) ?? 0,
          motos: motosTotal,
          motosDisponibles:
            (motosMap.get(municipality)?.disponibles as number) ?? 0,
          usuarios: (usuariosMap.get(municipality)?.total as number) ?? 0,
          reportes: (reportesMap.get(municipality)?.total as number) ?? 0,
          tasaVerificacion:
            motosTotal > 0 ? Math.round((motosVerif / motosTotal) * 100) : 0,
        };
      })
      .sort((a, b) => b.motos + b.talleres - (a.motos + a.talleres));
  }

  // ============================================================
  // TASAS GLOBALES
  // ============================================================
  const tasaVerificacion =
    motos > 0 ? Math.round((motosVerificadas / motos) * 100) : 0;
  const tasaVenta = motos > 0 ? Math.round((motosVendidas / motos) * 100) : 0;

  // ============================================================
  // TARJETAS PRINCIPALES
  // ============================================================
  const cards = [
    {
      href: '/admin/talleres',
      title: 'Talleres',
      value: talleres,
      sub: `${talleresVerificados} verificados`,
      color: 'orange',
      icon: '🔧',
    },
    {
      href: '/admin/motos',
      title: 'Motos',
      value: motos,
      sub: `${motosDisponibles} disponibles · ${motosVendidas} vendidas`,
      color: 'blue',
      icon: '🏍️',
    },
    {
      href: '/admin/usuarios',
      title: 'Usuarios',
      value: usuarios,
      sub: `+${usuariosNuevosMes} este mes`,
      color: 'green',
      icon: '👥',
    },
    {
      href: '/admin/reportes',
      title: 'Reportes',
      value: reportesAbiertos,
      sub:
        reportesAbiertos === 0
          ? 'Sin pendientes'
          : reportesUrgentes > 0
            ? `${reportesUrgentes} urgentes`
            : 'Requieren atencion',
      color: reportesAbiertos > 0 ? 'red' : 'gray',
      icon: '🚨',
    },
  ];

  const colorClass: Record<string, string> = {
    orange: 'border-orange-200 bg-orange-50 text-orange-700',
    blue: 'border-blue-200 bg-blue-50 text-blue-700',
    green: 'border-green-200 bg-green-50 text-green-700',
    red: 'border-red-200 bg-red-50 text-red-700',
    gray: 'border-gray-200 bg-gray-50 text-gray-700',
  };

  // ============================================================
  // MÉTRICAS SECUNDARIAS
  // ============================================================
  const metrics = [
    {
      label: 'Tasa de verificacion',
      value: `${tasaVerificacion}%`,
      sub: `${motosVerificadas} de ${motos} motos`,
      progress: tasaVerificacion,
      color: 'green',
    },
    {
      label: 'Tasa de venta',
      value: `${tasaVenta}%`,
      sub: `${motosVendidas} de ${motos} motos`,
      progress: tasaVenta,
      color: 'blue',
    },
    {
      label: 'Verificaciones este mes',
      value: verificacionesMes,
      sub: 'Ultimos 30 dias',
      progress: null,
      color: 'orange',
    },
  ];

  const progressColor: Record<string, string> = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    orange: 'bg-orange-500',
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">
              Panel del administrador
            </h1>
            {isSuperAdmin && (
              <span className="rounded-full bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-1">
                SUPERADMIN
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {isSuperAdmin
              ? `Acceso global · ${municipiosStats.length} municipio${municipiosStats.length === 1 ? '' : 's'} con actividad`
              : `Administrando: ${session.managedMunicipalities.join(', ')}`}
          </p>
        </div>
        <Link
          href="/"
          className="text-sm text-orange-600 hover:underline font-medium self-start sm:self-center"
        >
          Ver catalogo publico →
        </Link>
      </div>

      {/* Cards principales */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className={`rounded-lg border p-4 hover:shadow-md transition-shadow ${colorClass[c.color]}`}
          >
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold uppercase opacity-80">
                {c.title}
              </p>
              <span className="text-xl opacity-70" aria-hidden>
                {c.icon}
              </span>
            </div>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
            <p className="text-xs mt-0.5 opacity-80 truncate">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Metricas secundarias */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-lg border border-gray-200 bg-white p-4"
          >
            <p className="text-xs font-semibold text-gray-500 uppercase">
              {m.label}
            </p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{m.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{m.sub}</p>
            {m.progress !== null && (
              <div className="mt-3 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className={`h-full ${progressColor[m.color]}`}
                  style={{ width: `${m.progress}%` }}
                />
              </div>
            )}
          </div>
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
                    <dd className="font-bold text-gray-900 text-lg">
                      {m.talleres}
                    </dd>
                    {m.talleresVerificados > 0 && (
                      <dd className="text-green-600 text-xs">
                        {m.talleresVerificados} ✓
                      </dd>
                    )}
                  </div>
                  <div>
                    <dt className="text-gray-500">Motos</dt>
                    <dd className="font-bold text-gray-900 text-lg">{m.motos}</dd>
                    <dd className="text-xs text-gray-500">
                      {m.motosDisponibles} disp.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Usuarios</dt>
                    <dd className="font-bold text-gray-900 text-lg">
                      {m.usuarios}
                    </dd>
                    {m.reportes > 0 && (
                      <dd className="text-red-600 text-xs">
                        {m.reportes} reporte{m.reportes === 1 ? '' : 's'}
                      </dd>
                    )}
                  </div>
                </dl>

                {/* Barra de tasa de verificacion */}
                {m.motos > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-500">Verificadas</span>
                      <span className="font-semibold text-gray-700">
                        {m.tasaVerificacion}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${m.tasaVerificacion}%` }}
                      />
                    </div>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Acciones rapidas */}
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
          <Link
            href="/admin/motos"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Ver motos
          </Link>
          <Link
            href="/admin/usuarios"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Ver usuarios
          </Link>
        </div>
      </section>
    </main>
  );
}