// src/app/publicar/page.tsx
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { PublishForm } from '@/components/motos/PublishForm';

export const metadata = { title: 'Publicar moto' };

export default async function PublicarPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/publicar');

  await dbConnect();
  const user = await User.findById(session.userId).lean();
  if (!user) redirect('/login');

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Publicar moto</h1>
        <p className="text-sm text-gray-500">
          Completa los datos. Podrás editar o marcar como vendida después.
        </p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <PublishForm defaultMunicipality={user.municipality} />
      </div>
    </main>
  );
}