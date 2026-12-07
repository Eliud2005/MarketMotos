// src/app/admin/talleres/nuevo/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import { WorkshopForm } from '@/components/admin/WorkshopForm';

export const metadata = { title: 'Nuevo taller' };

export default async function NuevoTallerPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/admin/talleres/nuevo');
  if (session.role !== 'admin' && session.role !== 'superadmin') {
    redirect('/perfil');
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/admin/talleres"
        className="text-sm text-orange-600 hover:underline mb-4 inline-block"
      >
        ← Volver a talleres
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nuevo taller</h1>
        <p className="text-sm text-gray-500 mt-1">
          Registra un taller aliado como Punto de Encuentro Seguro.
        </p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <WorkshopForm />
      </div>
    </main>
  );
}