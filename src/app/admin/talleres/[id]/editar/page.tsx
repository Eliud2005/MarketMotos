// src/app/admin/talleres/[id]/editar/page.tsx
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';
import { WorkshopForm } from '@/components/admin/WorkshopForm';

export const metadata = { title: 'Editar taller' };

export default async function EditarTallerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionFromCookies();
  if (!session) redirect(`/login?next=/admin/talleres/${id}/editar`);
  if (session.role !== 'admin' && session.role !== 'superadmin') redirect('/perfil');

  await dbConnect();

  let taller;
  try {
    taller = await Workshop.findById(id).lean();
  } catch {
    notFound();
  }
  if (!taller) notFound();

  // Admin solo puede editar talleres de sus municipios
  if (session.role === 'admin' && !session.managedMunicipalities.includes(taller.municipality)) {
    redirect('/admin/talleres');
  }

  const [lng, lat] = taller.location.coordinates;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/admin/talleres" className="text-sm text-orange-600 hover:underline mb-4 inline-block">
        ← Volver a talleres
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar taller</h1>
        <p className="text-sm text-gray-500 mt-1">{taller.name}</p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <WorkshopForm
          workshopId={taller._id.toString()}
          defaultValues={{
            name: taller.name,
            municipality: taller.municipality,
            address: taller.address,
            phone: taller.phone,
            whatsapp: taller.whatsapp,
            lat,
            lng,
            services: taller.services ?? [],
            horario: taller.horario,
            isVerified: taller.isVerified,
            isActive: taller.isActive,
          }}
        />
      </div>
    </main>
  );
}