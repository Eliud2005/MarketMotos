// src/app/reportar/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { ReportForm } from '@/components/reporte/ReportForm';

export const metadata = { title: 'Reportar un problema' };

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ReportarPage({ searchParams }: PageProps) {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login?next=/reportar');

  const params = await searchParams;
  const motoId = typeof params.moto === 'string' ? params.moto : '';

  await dbConnect();

  const user = await User.findById(session.userId).lean();
  if (!user) redirect('/login');

  // Si viene motoId, cargar datos de la moto
  let motoTitle: string | undefined;
  let motoMunicipality: string | undefined;
  if (motoId) {
    try {
      const moto = await Moto.findById(motoId).lean();
      if (moto) {
        motoTitle = `${moto.brand} ${moto.model} ${moto.year}`;
        motoMunicipality = moto.municipality;
      }
    } catch {
      // ID inválido, ignorar
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href={motoId ? `/motos/${motoId}` : '/'}
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline mb-4"
      >
        ← Volver
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reportar un problema</h1>
        <p className="text-sm text-gray-500 mt-1">
          Tu reporte nos ayuda a mantener MarketMotos seguro para todos. Toda
          la información se maneja de forma confidencial.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <ReportForm
          motoId={motoId || undefined}
          motoTitle={motoTitle}
          defaultMunicipality={motoMunicipality ?? user.municipality}
        />
      </div>
    </main>
  );
}