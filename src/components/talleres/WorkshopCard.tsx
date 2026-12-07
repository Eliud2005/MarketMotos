// src/components/talleres/WorkshopCard.tsx
import Link from 'next/link';

interface WorkshopCardProps {
  workshop: {
    _id: string;
    name: string;
    municipality: string;
    address: string;
    services: string[];
    isVerified: boolean;
    location: { type: 'Point'; coordinates: [number, number] };
  };
}

export function WorkshopCard({ workshop }: WorkshopCardProps) {
  const [lng, lat] = workshop.location.coordinates;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <Link
      href={`/talleres/${workshop._id}`}
      className="group block rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all"
    >
      <div className="relative h-32 bg-gradient-to-br from-orange-100 to-orange-50 flex items-center justify-center">
        <span className="text-4xl" aria-hidden>🔧</span>
        {workshop.isVerified && (
          <span className="absolute top-2 left-2 rounded-full bg-green-600 text-white text-xs font-semibold px-2.5 py-1 shadow">
            ✓ Verificado
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm text-gray-900 truncate group-hover:text-orange-600 transition-colors">
          {workshop.name}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{workshop.municipality}</p>
        <p className="text-xs text-gray-600 mt-2 line-clamp-2">{workshop.address}</p>

        {workshop.services.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {workshop.services.slice(0, 3).map((s) => (
              <span
                key={s}
                className="rounded-full bg-gray-100 text-gray-700 text-xs px-2 py-0.5"
              >
                {s}
              </span>
            ))}
            {workshop.services.length > 3 && (
              <span className="rounded-full bg-gray-100 text-gray-500 text-xs px-2 py-0.5">
                +{workshop.services.length - 3}
              </span>
            )}
          </div>
        )}

        <p className="mt-3 text-xs text-orange-600 font-medium group-hover:underline">
          Ver detalles →
        </p>
      </div>
    </Link>
  );
}