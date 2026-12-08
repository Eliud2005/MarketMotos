// src/app/admin/usuarios/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { AdminUserCard } from '@/components/admin/AdminUserCard';

export const metadata = { title: 'Usuarios' };
export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminUsuariosPage({ searchParams }: PageProps) {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin/usuarios');
  if (session.role !== 'admin' && session.role !== 'superadmin') redirect('/perfil');

  const params = await searchParams;
  const municipio = typeof params.municipio === 'string' ? params.municipio : '';
  const rol = typeof params.rol === 'string' ? params.rol : '';
  const inactivos = params.inactivos === '1';

  await dbConnect();

  const isSuperAdmin = session.role === 'superadmin';
  const scope = isSuperAdmin ? null : session.managedMunicipalities;

  const baseFilter: Record<string, unknown> = {};

  // Filtro por municipio según rol
  if (scope) baseFilter.municipality = { $in: scope };
  if (municipio) baseFilter.municipality = municipio;

  // RESTRICCIÓN CLAVE: admin NO ve otros admins ni superadmins
  if (!isSuperAdmin) {
    baseFilter.role = { $in: ['user', 'mechanic'] };
  }

  // Filtro por rol (solo si es válido para el rol del que consulta)
  if (rol) {
    if (!isSuperAdmin && (rol === 'admin' || rol === 'superadmin')) {
      // Admin intenta filtrar por rol que no puede ver → mostrar vacío
      baseFilter.role = 'never-match-this';
    } else {
      baseFilter.role = rol;
    }
  }

  if (!inactivos) baseFilter.isActive = true;

  // Opciones de rol según quién consulta
  const roleOptions = isSuperAdmin
    ? [
        { value: '', label: 'Todos los roles' },
        { value: 'user', label: 'Usuarios' },
        { value: 'mechanic', label: 'Mecanicos' },
        { value: 'admin', label: 'Admins' },
        { value: 'superadmin', label: 'Superadmins' },
      ]
    : [
        { value: '', label: 'Todos los roles' },
        { value: 'user', label: 'Usuarios' },
        { value: 'mechanic', label: 'Mecanicos' },
      ];

  const [usuarios, workshops, municipalitiesList] = await Promise.all([
    User.find(baseFilter).sort({ role: 1, createdAt: -1 }).limit(200).lean(),
    Workshop.find({
      isActive: true,
      ...(scope ? { municipality: { $in: scope } } : {}),
    })
      .select('name _id')
      .lean(),
    isSuperAdmin
      ? User.distinct('municipality', {})
      : Promise.resolve(session.managedMunicipalities),
  ]);

  const hasFilters = Boolean(municipio || rol || inactivos);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/admin"
        className="text-sm text-orange-600 hover:underline mb-4 inline-block"
      >
        ← Volver al panel
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        <p className="text-sm text-gray-500 mt-1">
          {usuarios.length} usuario{usuarios.length === 1 ? '' : 's'}{' '}
          {hasFilters ? 'con los filtros aplicados' : 'en total'}
        </p>
      </div>

      <form method="GET" className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
        <select
          name="municipio"
          defaultValue={municipio}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white"
        >
          <option value="">Todos los municipios</option>
          {municipalitiesList.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          name="rol"
          defaultValue={rol}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white"
        >
          {roleOptions.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 bg-white cursor-pointer">
          <input
            type="checkbox"
            name="inactivos"
            value="1"
            defaultChecked={inactivos}
            className="h-4 w-4 rounded border-gray-300 text-orange-600"
          />
          <span className="text-sm text-gray-700">Incluir inactivos</span>
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            Filtrar
          </button>
          {hasFilters && (
            <Link
              href="/admin/usuarios"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {usuarios.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm">
            {hasFilters
              ? 'No hay usuarios con esos filtros.'
              : 'No hay usuarios registrados.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {usuarios.map((u) => {
            const canEdit =
              isSuperAdmin ||
              (session.role === 'admin' &&
                (u.role === 'user' || u.role === 'mechanic'));

            return (
              <AdminUserCard
                key={u._id.toString()}
                user={{
                  _id: u._id.toString(),
                  firstName: u.firstName,
                  lastName: u.lastName,
                  email: u.email,
                  phone: u.phone,
                  role: u.role,
                  municipality: u.municipality,
                  managedMunicipalities: u.managedMunicipalities ?? [],
                  workshopId: u.workshopId ? u.workshopId.toString() : null,
                  isActive: u.isActive,
                  createdAt: u.createdAt.toISOString(),
                }}
                workshops={workshops.map((w) => ({
                  _id: w._id.toString(),
                  name: w.name,
                }))}
                canEdit={canEdit}
                canAssignAdminRoles={isSuperAdmin}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}