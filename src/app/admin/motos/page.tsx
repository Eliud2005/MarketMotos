// src/app/admin/motos/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { AdminMotoCard } from '@/components/admin/AdminMotoCard';

export const metadata = { title: 'Motos' };
export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const STATUS_OPTIONS = [
  { value: '', label: 'Todos los estados' },
  { value: 'available', label: 'Publicadas' },
  { value: 'paused', label: 'Pausadas' },
  { value: 'sold', label: 'Vendidas' },
  { value: 'draft', label: 'Borradores' },
];

export default async function AdminMotosPage({ searchParams }: PageProps) {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin/motos');
  if (session.role !== 'admin' && session.role !== 'superadmin') redirect('/perfil');

  const params = await searchParams;
  const municipio = typeof params.municipio === 'string' ? params.municipio : '';
  const estado = typeof params.estado === 'string' ? params.estado : '';
  const verificada = params.verificada === '1';

  await dbConnect();

  const isSuperAdmin = session.role === 'superadmin';
  const scope = isSuperAdmin ? null : session.managedMunicipalities;

  // Filtro por municipio según rol
  const baseFilter: Record<string, unknown> = {};
  if (scope) baseFilter.municipality = { $in: scope };
  if (municipio) baseFilter.municipality = municipio;
  if (estado) baseFilter.saleStatus = estado;
  if (verificada) baseFilter['verification.isVerified'] = true;

  // Lista de municipios para el dropdown
  const municipalitiesList = isSuperAdmin
    ? await Moto.distinct('municipality', {})
    : session.managedMunicipalities;

  const motos = await Moto.find(baseFilter)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  // Cargar los vendedores en una sola query
  const sellerIds = Array.from(new Set(motos.map((m) => m.sellerId.toString())));
  const sellers = await User.find({ _id: { $in: sellerIds } })
    .select('firstName lastName email')
    .lean();
  const sellersMap = new Map(sellers.map((s) => [s._id.toString(), s]));

  const hasFilters = Boolean(municipio || estado || verificada);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/admin"
        className="text-sm text-orange-600 hover:underline mb-4 inline-block"
      >
        ← Volver al panel
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Motos</h1>
        <p className="text-sm text-gray-500 mt-1">
          {motos.length} moto{motos.length === 1 ? '' : 's'}{' '}
          {hasFilters ? 'con los filtros aplicados' : 'en total'}
        </p>
      </div>

      {/* Filtros */}
      <form
        method="GET"
        className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4"
      >
        <select
          name="municipio"
          defaultValue={municipio}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        >
          <option value="">Todos los municipios</option>
          {municipalitiesList.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          name="estado"
          defaultValue={estado}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 bg-white cursor-pointer">
          <input
            type="checkbox"
            name="verificada"
            value="1"
            defaultChecked={verificada}
            className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
          />
          <span className="text-sm text-gray-700">Solo verificadas</span>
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
              href="/admin/motos"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {motos.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-500 text-sm">
            {hasFilters
              ? 'No hay motos con esos filtros.'
              : 'No hay motos registradas.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {motos.map((m) => {
            const seller = sellersMap.get(m.sellerId.toString());
            return (
              <AdminMotoCard
                key={m._id.toString()}
                moto={{
                  _id: m._id.toString(),
                  brand: m.brand,
                  model: m.model,
                  year: m.year,
                  price: m.price,
                  mileage: m.mileage,
                  municipality: m.municipality,
                  images: m.images ?? [],
                  saleStatus: m.saleStatus,
                  verification: {
                    isVerified: m.verification?.isVerified ?? false,
                  },
                  seller: {
                    name: seller
                      ? `${seller.firstName} ${seller.lastName}`
                      : 'Desconocido',
                    email: seller?.email ?? '',
                  },
                }}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}