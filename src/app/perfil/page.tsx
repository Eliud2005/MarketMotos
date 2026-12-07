// src/app/perfil/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { Moto } from '@/models/Moto';
import { LogoutButton } from '@/components/auth/LogoutButton';
import { MyMotoCard } from '@/components/motos/MyMotoCard';

export const metadata = { title: 'Mi perfil' };

export default async function PerfilPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/perfil');

  await dbConnect();

  const [user, motos] = await Promise.all([
    User.findById(session.userId).lean(),
    Moto.find({ sellerId: session.userId }).sort({ createdAt: -1 }).lean(),
  ]);

  if (!user) redirect('/login');

  const stats = {
    total: motos.length,
    available: motos.filter((m) => m.saleStatus === 'available').length,
    sold: motos.filter((m) => m.saleStatus === 'sold').length,
    paused: motos.filter((m) => m.saleStatus === 'paused').length,
  };

  const isMechanic = user.role === 'mechanic';
  const isAdmin = user.role === 'admin' || user.role === 'superadmin';

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">Mi perfil</h1>
          <LogoutButton />
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-gray-500 text-xs">Nombre</dt>
            <dd className="font-medium text-gray-900">
              {user.firstName} {user.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs">Email</dt>
            <dd className="text-gray-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs">Telefono</dt>
            <dd className="text-gray-900">{user.phone}</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs">Municipio</dt>
            <dd className="text-gray-900">{user.municipality}</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs">Rol</dt>
            <dd className="uppercase text-xs font-mono text-orange-600">
              {user.role}
            </dd>
          </div>
        </dl>

        {(isMechanic || isAdmin) && (
          <div className="mt-5 pt-5 border-t border-gray-200 space-y-2">
            {isMechanic && (
              <Link
                href="/mecanico"
                className="flex items-center justify-between rounded-lg bg-orange-50 border border-orange-200 px-4 py-3 hover:bg-orange-100 transition-colors"
              >
                <div>
                  <p className="font-semibold text-sm text-gray-900">
                    Panel del mecanico
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Verificar motos y ver mi historial
                  </p>
                </div>
                <span className="text-orange-600 font-bold text-lg">→</span>
              </Link>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center justify-between rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 hover:bg-blue-100 transition-colors"
              >
                <div>
                  <p className="font-semibold text-sm text-gray-900">
                    Panel del administrador
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Gestionar talleres, motos y reportes
                  </p>
                </div>
                <span className="text-blue-600 font-bold text-lg">→</span>
              </Link>
            )}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Mis motos</h2>
            <p className="text-xs text-gray-500">
              {stats.total} en total - {stats.available} publicadas - {stats.paused} pausadas - {stats.sold} vendidas
            </p>
          </div>
          <Link
            href="/publicar"
            className="rounded-md bg-orange-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
          >
            + Publicar
          </Link>
        </div>

        {motos.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
            <p className="text-sm text-gray-500 mb-3">
              Aun no has publicado ninguna moto.
            </p>
            <Link
              href="/publicar"
              className="inline-block rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
            >
              Publicar mi primera moto
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {motos.map((moto) => (
              <MyMotoCard
                key={moto._id.toString()}
                moto={{
                  _id: moto._id.toString(),
                  brand: moto.brand,
                  model: moto.model,
                  year: moto.year,
                  price: moto.price,
                  mileage: moto.mileage,
                  images: moto.images ?? [],
                  saleStatus: moto.saleStatus,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}