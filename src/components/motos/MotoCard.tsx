// src/components/motos/MotoCard.tsx
import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, formatMileage } from '@/lib/format';

interface MotoCardProps {
  moto: {
    _id: string;
    brand: string;
    model: string;
    year: number;
    price: number;
    mileage: number;
    engineCc: number;
    municipality: string;
    images: string[];
    verification: { isVerified: boolean; badge: string | null };
  };
}

export function MotoCard({ moto }: MotoCardProps) {
  const image = moto.images?.[0];
  const title = `${moto.brand} ${moto.model} ${moto.year}`;

  return (
    <Link
      href={`/motos/${moto._id}`}
      className="group block rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all"
    >
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-gray-400">
            Sin imagen
          </div>
        )}
        {moto.verification.isVerified && (
          <span className="absolute top-2 left-2 rounded-full bg-green-600 text-white text-xs font-semibold px-2.5 py-1 shadow">
            ✓ Verificada
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm text-gray-900 truncate">{title}</h3>
        <p className="text-xs text-gray-500 mt-1">
          {formatMileage(moto.mileage)} · {moto.engineCc} cc
        </p>
        <div className="flex items-end justify-between mt-3 gap-2">
          <span className="text-xl font-bold text-orange-600">
            {formatPrice(moto.price)}
          </span>
          <span className="text-xs text-gray-500 truncate">{moto.municipality}</span>
        </div>
      </div>
    </Link>
  );
}