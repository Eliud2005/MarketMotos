// src/app/motos/[id]/page.tsx
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { formatPrice, formatMileage, buildWhatsAppLink } from '@/lib/format';
import { MotoCard } from '@/components/motos/MotoCard';
import { BuyModal } from '@/components/motos/BuyModal';

export default async function MotoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSessionFromCookies();

  await dbConnect();

  let moto;
  try {
    moto = await Moto.findById(id).lean();
  } catch {
    notFound();
  }

  if (!moto || moto.saleStatus === 'draft') notFound();

  let sellerContact: { name: string; phone: string } | null = null;
  if (session) {
    const seller = await User.findById(moto.sellerId)
      .select('firstName lastName phone')
      .lean();
    if (seller) {
      sellerContact = {
        name: `${seller.firstName} ${seller.lastName}`,
        phone: seller.phone,
      };
    }
  }

  const workshops = await Workshop.find({ isActive: true })
    .sort({ name: 1 })
    .lean();

  const workshopsSerialized = workshops.map((w) => ({
    _id: w._id.toString(),
    name: w.name,
    address: w.address,
    municipality: w.municipality,
    horario: w.horario,
  }));

  const priceMin = Math.round(moto.price * 0.7);
  const priceMax = Math.round(moto.price * 1.3);

  const [sameBrand, sameMunicipality, samePriceRange] = await Promise.all([
    Moto.find({ _id: { $ne: moto._id }, saleStatus: 'available', brand: moto.brand })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Moto.find({
      _id: { $ne: moto._id },
      saleStatus: 'available',
      municipality: moto.municipality,
      brand: { $ne: moto.brand },
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Moto.find({
      _id: { $ne: moto._id },
      saleStatus: 'available',
      price: { $gte: priceMin, $lte: priceMax },
      brand: { $ne: moto.brand },
      municipality: { $ne: moto.municipality },
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
  ]);

  const seen = new Set<string>();
  const similarMotos: typeof sameBrand = [];
  for (const list of [sameBrand, sameMunicipality, samePriceRange]) {
    for (const m of list) {
      const key = m._id.toString();
      if (seen.has(key)) continue;
      seen.add(key);
      similarMotos.push(m);
      if (similarMotos.length >= 8) break;
    }
    if (similarMotos.length >= 8) break;
  }

  const title = `${moto.brand} ${moto.model} ${moto.year}`;
  const isSold = moto.saleStatus === 'sold';
  const isOwner = session?.userId === moto.sellerId.toString();
  const priceFormatted = formatPrice(moto.price);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link
        href="/"
        className="inline-flex items-center text-sm text-[#1B2A4A] hover:text-[#24365C] font-medium hover:underline"
      >
        ← Volver al catálogo
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-3">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            {moto.images?.[0] ? (
              <Image
                src={moto.images[0]}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                Sin imágenes
              </div>
            )}
          </div>

          {moto.images && moto.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {moto.images.slice(1).map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200"
                >
                  <Image
                    src={img}
                    alt={`${title} foto ${i + 2}`}
                    fill
                    sizes="25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              {moto.verification?.isVerified && (
                <span className="inline-flex items-center rounded-full bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1">
                  ✓ Verificada por taller aliado
                </span>
              )}
              {isSold && (
                <span className="inline-flex items-center rounded-full bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-1">
                  Vendida
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-3xl font-bold text-[#1B2A4A] mt-1">{priceFormatted}</p>
            <p className="text-sm text-gray-500 mt-1">{moto.municipality}</p>
            {!isSold && (
              <p className="text-xs text-gray-500 mt-1">
                Revisión en taller aliado: ~$350 MXN (se descuenta si compras)
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm border-t border-b border-gray-200 py-4">
            <div>
              <dt className="text-gray-500 text-xs">Año</dt>
              <dd className="font-medium text-gray-900">{moto.year}</dd>
            </div>
            <div>
              <dt className="text-gray-500 text-xs">Kilometraje</dt>
              <dd className="font-medium text-gray-900">{formatMileage(moto.mileage)}</dd>
            </div>
            <div>
              <dt className="text-gray-500 text-xs">Cilindrada</dt>
              <dd className="font-medium text-gray-900">{moto.engineCc} cc</dd>
            </div>
            <div>
              <dt className="text-gray-500 text-xs">Marca</dt>
              <dd className="font-medium text-gray-900">{moto.brand}</dd>
            </div>
          </dl>

          {moto.features && moto.features.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-900 mb-2">Características</h2>
              <div className="flex flex-wrap gap-1.5">
                {moto.features.map((f: string) => (
                  <span
                    key={f}
                    className="rounded-full bg-gray-100 text-gray-700 text-xs px-2.5 py-1"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {moto.description && (
            <div>
              <h2 className="text-sm font-semibold text-gray-900 mb-1">Descripción</h2>
              <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                {moto.description}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200">
            {isSold ? (
              <div className="rounded-lg bg-gray-100 p-4 text-center">
                <p className="text-sm text-gray-600">Esta moto ya fue vendida.</p>
              </div>
            ) : session && sellerContact ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500">Vendedor</p>
                  <p className="font-medium text-gray-900">
                    {sellerContact.name}
                    {isOwner && (
                      <span className="text-xs text-[#1B2A4A] ml-2">· Eres tú</span>
                    )}
                  </p>
                </div>

                {!isOwner && (
                  <>
                    <BuyModal
                      workshops={workshopsSerialized}
                      phone={sellerContact.phone}
                      motoTitle={title}
                      price={moto.price}
                      priceFormatted={priceFormatted}
                    />

                    <p className="text-center text-xs text-gray-500">
                      ¿Solo tienes una pregunta?{' '}
                      <a
                        href={buildWhatsAppLink(sellerContact.phone, title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1B2A4A] hover:underline font-medium"
                      >
                        Contactar por WhatsApp
                      </a>
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[#C9D3E3] bg-[#F1F4F9] p-4 text-center">
                <p className="text-sm text-gray-700 mb-3">
                  Inicia sesión para ver el contacto del vendedor
                </p>
                <Link
                  href={`/login?next=/motos/${moto._id.toString()}`}
                  className="inline-block rounded-lg bg-[#1B2A4A] px-5 py-2.5 text-white text-sm font-medium hover:bg-[#24365C] transition-colors"
                >
                  Iniciar sesión
                </Link>
                <p className="text-xs text-gray-500 mt-2">
                  ¿No tienes cuenta?{' '}
                  <Link
                    href={`/register?next=/motos/${moto._id.toString()}`}
                    className="text-[#1B2A4A] hover:underline font-medium"
                  >
                    Crear una
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {similarMotos.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Motos similares</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {similarMotos.length} moto{similarMotos.length === 1 ? '' : 's'} que podrían
                interesarte
              </p>
            </div>
            <Link
              href="/"
              className="text-sm text-[#1B2A4A] hover:text-[#24365C] font-medium hover:underline"
            >
              Ver todas →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {similarMotos.map((m) => (
              <MotoCard
                key={m._id.toString()}
                moto={{
                  _id: m._id.toString(),
                  brand: m.brand,
                  model: m.model,
                  year: m.year,
                  price: m.price,
                  mileage: m.mileage,
                  engineCc: m.engineCc,
                  municipality: m.municipality,
                  images: m.images ?? [],
                  verification: {
                    isVerified: m.verification?.isVerified ?? false,
                    badge: m.verification?.badge ?? null,
                  },
                }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}