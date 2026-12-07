// src/app/motos/[id]/editar/page.tsx
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { PublishForm } from '@/components/motos/PublishForm';

export const metadata = { title: 'Editar moto' };

export default async function EditarMotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSessionFromCookies();
  if (!session) redirect(`/login?next=/motos/${id}/editar`);

  await dbConnect();

  let moto;
  try {
    moto = await Moto.findById(id)
      .select('+plateNumber +identificationNumber')
      .lean();
  } catch {
    notFound();
  }

  if (!moto) notFound();
  if (moto.sellerId.toString() !== session.userId) redirect(`/motos/${id}`);

  const user = await User.findById(session.userId).lean();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/perfil"
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline mb-4"
      >
        ← Volver al perfil
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar moto</h1>
        <p className="text-sm text-gray-500">
          Cambia los datos y guarda. La placa y el NIV se mantienen privados.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <PublishForm
          defaultMunicipality={user?.municipality ?? 'Ocotlán de Morelos'}
          motoId={moto._id.toString()}
          defaultValues={{
            brand: moto.brand,
            model: moto.model,
            year: moto.year,
            plateNumber: moto.plateNumber ?? '',
            identificationNumber: moto.identificationNumber ?? '',
            price: moto.price,
            mileage: moto.mileage,
            engineCc: moto.engineCc,
            features: moto.features ?? [],
            description: moto.description,
            images: moto.images ?? [],
            municipality: moto.municipality,
          }}
        />
      </div>
    </main>
  );
}