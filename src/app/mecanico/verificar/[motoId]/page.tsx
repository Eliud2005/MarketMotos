// src/app/mecanico/verificar/[motoId]/page.tsx
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { VerificationForm } from '@/components/mecanico/VerificationForm';

export const metadata = { title: 'Emitir verificacion' };

export default async function VerificarPage({
  params,
}: {
  params: Promise<{ motoId: string }>;
}) {
  const { motoId } = await params;
  const session = await getSessionFromCookies();
  if (!session) redirect(`/login?next=/mecanico/verificar/${motoId}`);
  if (session.role !== 'mechanic') redirect('/perfil');

  await dbConnect();

  let moto;
  try {
    moto = await Moto.findById(motoId)
      .select('+plateNumber +identificationNumber')
      .lean();
  } catch {
    notFound();
  }
  if (!moto) notFound();

  const seller = await User.findById(moto.sellerId)
    .select('firstName lastName phone')
    .lean();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/mecanico"
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline mb-4"
      >
        ← Volver al panel
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Emitir verificacion</h1>
        <p className="text-sm text-gray-500 mt-1">
          Inspecciona la moto fisicamente antes de emitir la insignia.
        </p>
      </div>

      <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 mb-4">
        <p className="text-xs text-orange-700 font-semibold mb-1">Moto a verificar</p>
        <p className="font-semibold text-gray-900">
          {moto.brand} {moto.model} {moto.year}
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Placa: {moto.plateNumber} · NIV: {moto.identificationNumber}
        </p>
        <p className="text-xs text-gray-600">
          Vendedor: {seller ? `${seller.firstName} ${seller.lastName}` : 'Desconocido'} · {moto.municipality}
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <VerificationForm motoId={moto._id.toString()} />
      </div>
    </main>
  );
}