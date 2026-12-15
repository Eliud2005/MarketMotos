// src/app/motos/[id]/page.tsx
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { formatPrice, formatMileage, buildWhatsAppLink, buildWhatsAppBuyLink } from '@/lib/format';
import { MotoCard } from '@/components/motos/MotoCard';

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

  // ============================================================
  // MOTOS SIMILARES
  // ============================================================
  // Estrategia:
  // 1) Primero, misma marca (más relevante)
  // 2) Luego, mismo municipio
  // 3) Luego, mismo rango de precio (±30%)
  // Excluye la moto actual, motos vendidas/borrador, y verifica que
  // no repita motos entre categorías.
  const priceMin = Math.round(moto.price * 0.7);
  const priceMax = Math.round(moto.price * 1.3);

  const [sameBrand, sameMunicipality, samePriceRange] = await Promise.all([
    Moto.find({
      _id: { $ne: moto._id },
      saleStatus: 'available',
      brand: moto.brand,
    })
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

  // Combinar, eliminar duplicados, máximo 8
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

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link
        href="/"
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline"
      >
        ← Volver al catálogo
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Galería */}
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

        {/* Info lateral */}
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
            <p className="text-3xl font-bold text-orange-600 mt-1">
              {formatPrice(moto.price)}
            </p>
            <p className="text-sm text-gray-500 mt-1">{moto.municipality}</p>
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

          {/* Bloque informativo: compra con verificación */}
          {!isSold && (
            <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 text-sm text-gray-700 space-y-2">
              <p className="font-semibold text-orange-800">
                Compra con verificación en taller aliado
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>
                  La revisión se realiza en un <strong>taller aliado</strong> (punto de encuentro seguro).
                </li>
                <li>
                  El comprador paga la tarifa de revisión directamente al taller
                  (aproximadamente <strong>$350 MXN</strong>).
                </li>
                <li>
                  Si después de la revisión <strong>decides comprar la moto</strong>, la tarifa de
                  revisión <strong>se descuenta del precio de compra</strong>.
                </li>
                <li>
                  Si <strong>no compras</strong>, la tarifa de revisión <strong>no se reembolsa</strong>
                  (la revisión ya se realizó).
                </li>
                <li>
                  El pago de la moto se hace <strong>directamente al vendedor</strong> en el taller.
                  MarketMotos no retiene dinero.
                </li>
              </ul>
            </div>
          )}

          {/* Contacto */}
          <div className="pt-4 border-t border-gray-200">
            {isSold ? (
              <div className="rounded-lg bg-gray-100 p-4 text-center">
                <p className="text-sm text-gray-600">
                  Esta moto ya fue vendida.
                </p>
              </div>
            ) : session && sellerContact ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500">Vendedor</p>
                  <p className="font-medium text-gray-900">
                    {sellerContact.name}
                    {isOwner && <span className="text-xs text-orange-600 ml-2">· Eres tú</span>}
                  </p>
                </div>

                <a
                  href={buildWhatsAppLink(sellerContact.phone, title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-lg bg-green-600 px-4 py-3 text-white font-medium hover:bg-green-700 transition-colors"
                >
                  Contactar por WhatsApp
                </a>

                {!isOwner && (
                  <a
                    href={buildWhatsAppBuyLink(
                      sellerContact.phone,
                      title,
                      moto.price
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full rounded-lg bg-orange-600 px-4 py-3 text-white font-medium hover:bg-orange-700 transition-colors"
                  >
                    Comprar con verificación
                  </a>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-orange-200 bg-orange-50 p-4 text-center">
                <p className="text-sm text-gray-700 mb-3">
                  Inicia sesión para ver el contacto del vendedor
                </p>
                <Link
                  href={`/login?next=/motos/${moto._id.toString()}`}
                  className="inline-block rounded-lg bg-orange-600 px-5 py-2.5 text-white text-sm font-medium hover:bg-orange-700 transition-colors"
                >
                  Iniciar sesión
                </Link>
                <p className="text-xs text-gray-500 mt-2">
                  ¿No tienes cuenta?{' '}
                  <Link
                    href={`/register?next=/motos/${moto._id.toString()}`}
                    className="text-orange-600 hover:underline font-medium"
                  >
                    Crear una
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOTOS SIMILARES */}
      {/* ============================================================ */}
      {similarMotos.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Motos similares
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {similarMotos.length} moto{similarMotos.length === 1 ? '' : 's'} que
                podrían interesarte
              </p>
            </div>
            <Link
              href="/"
              className="text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline"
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