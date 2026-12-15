// src/app/admin/reportes/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Report } from '@/models/Report';
import { User } from '@/models/User';
import { Moto } from '@/models/Moto';
import { AdminReportCard } from '@/components/admin/AdminReportCard';

export const metadata = { title: 'Reportes' };
export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminReportesPage({ searchParams }: PageProps) {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin/reportes');
  if (session.role !== 'admin' && session.role !== 'superadmin') redirect('/perfil');

  const params = await searchParams;
  const estado = typeof params.estado === 'string' ? params.estado : 'open';

  await dbConnect();

  const isSuperAdmin = session.role === 'superadmin';
  const scope = isSuperAdmin ? null : session.managedMunicipalities;

  const filter: Record<string, unknown> = {};
  if (scope) filter.municipality = { $in: scope };
  if (estado) filter.status = estado;

  const reportes = await Report.find(filter)
    .sort({ priority: -1, createdAt: -1 })
    .limit(100)
    .lean();

  // Cargar reportantes y motos en bulk
  const userIds = Array.from(
    new Set(reportes.map((r) => r.reportedByUserId.toString()))
  );
  const motoIds = reportes
    .map((r) => r.motorcycleId?.toString())
    .filter(Boolean) as string[];

  const [users, motos] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select('firstName lastName email').lean(),
    motoIds.length > 0
      ? Moto.find({ _id: { $in: motoIds } }).select('brand model year').lean()
      : Promise.resolve([]),
  ]);

  const usersMap = new Map(users.map((u) => [u._id.toString(), u]));
  const motosMap = new Map(motos.map((m) => [m._id.toString(), m]));

  const counts = {
    open: await Report.countDocuments({ ...filter, status: 'open' }),
    in_review: await Report.countDocuments({ ...filter, status: 'in_review' }),
    closed: await Report.countDocuments({
      ...filter,
      status: {
        $in: [
          'resolved_favor_reporter',
          'resolved_favor_reported',
          'resolved_neutral',
          'dismissed',
        ],
      },
    }),
  };

  const tabs = [
    { value: 'open', label: `Abiertos (${counts.open})` },
    { value: 'in_review', label: `En revisión (${counts.in_review})` },
    { value: 'closed', label: `Cerrados (${counts.closed})` },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/admin"
        className="text-sm text-orange-600 hover:underline mb-4 inline-block"
      >
        ← Volver al panel
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
        <p className="text-sm text-gray-500 mt-1">
          Reportes de usuarios sobre motos, talleres o comportamiento.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 border-b border-gray-200">
        {tabs.map((t) => {
          const active = estado === t.value;
          const href =
            t.value === 'closed'
              ? '/admin/reportes?estado=resolved_favor_reporter'
              : `/admin/reportes?estado=${t.value}`;
          return (
            <Link
              key={t.value}
              href={href}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                active
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {reportes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm">
            No hay reportes en esta categoría.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reportes.map((r) => {
            const reporter = usersMap.get(r.reportedByUserId.toString());
            const moto = r.motorcycleId
              ? motosMap.get(r.motorcycleId.toString())
              : null;
            return (
              <AdminReportCard
                key={r._id.toString()}
                report={{
                  _id: r._id.toString(),
                  category: r.category,
                  reason: r.reason,
                  description: r.description,
                  status: r.status,
                  priority: r.priority,
                  municipality: r.municipality,
                  createdAt: r.createdAt.toISOString(),
                  adminResolutionNotes: r.adminResolutionNotes ?? null,
                  resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
                  reporterName: reporter
                    ? `${reporter.firstName} ${reporter.lastName}`
                    : 'Usuario desconocido',
                  motoTitle: moto
                    ? `${moto.brand} ${moto.model} ${moto.year}`
                    : null,
                }}
                canResolve={true}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}