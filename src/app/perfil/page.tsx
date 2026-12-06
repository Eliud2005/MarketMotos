// src/app/perfil/page.tsx
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { LogoutButton } from '@/components/auth/logoutButton';

export const metadata = { title: 'Mi perfil' };

export default async function PerfilPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/perfil');

  await dbConnect();
  const user = await User.findById(session.userId).lean();
  if (!user) redirect('/login');

  return (
    <main className="min-h-screen p-4 bg-gray-50">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Mi perfil</h1>
          <LogoutButton />
        </div>

        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-gray-500">Nombre</dt>
            <dd className="font-medium">
              {user.firstName} {user.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Teléfono</dt>
            <dd>{user.phone}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Municipio</dt>
            <dd>{user.municipality}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Rol</dt>
            <dd className="uppercase text-xs font-mono">{user.role}</dd>
          </div>
        </dl>
      </div>
    </main>
  );
}