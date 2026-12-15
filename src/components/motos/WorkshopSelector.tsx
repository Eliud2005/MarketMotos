// src/components/motos/WorkshopSelector.tsx
'use client';

import { useState } from 'react';

type WorkshopOption = {
  _id: string;
  name: string;
  address: string;
  municipality: string;
  horario?: string;
};

type Props = {
  workshops: WorkshopOption[];
  phone: string;
  motoTitle: string;
  price: number;
  priceFormatted: string;
};

export function WorkshopSelector({
  workshops,
  phone,
  motoTitle,
  price,
  priceFormatted,
}: Props) {
  const [workshopId, setWorkshopId] = useState('');

  const workshop = workshops.find((w) => w._id === workshopId);

  function buildLink() {
    const clean = phone.replace(/\D/g, '');
    const tallerInfo = workshop
      ? `Quiero hacer la revisión en ${workshop.name} (${workshop.address}, ${workshop.municipality}).`
      : 'Quiero hacer la revisión en un taller aliado.';
    const message = `Hola, me interesa comprar tu moto ${motoTitle} (${priceFormatted}) que vi en MarketMotos. ${tallerInfo} Entiendo que la revisión cuesta aproximadamente $350 MXN, se descuenta del precio si compro y no se reembolsa si no compro. ¿Te parece si nos vemos ahí?`;
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Elige el taller aliado para la revisión
        </label>
        <select
          value={workshopId}
          onChange={(e) => setWorkshopId(e.target.value)}
          className="w-full rounded-lg border border-[#C9D3E3] bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]"
        >
          <option value="">Selecciona un taller...</option>
          {workshops.map((w) => (
            <option key={w._id} value={w._id}>
              {w.name} — {w.municipality} ({w.address})
            </option>
          ))}
        </select>
      </div>

      {workshop && (
        <div className="rounded-md bg-white border border-[#C9D3E3] p-3 text-xs text-gray-600 space-y-1">
          <p className="font-medium text-[#1B2A4A]">{workshop.name}</p>
          <p>{workshop.address}, {workshop.municipality}</p>
          {workshop.horario && <p>Horario: {workshop.horario}</p>}
        </div>
      )}

      <a
        href={buildLink()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!workshopId) e.preventDefault();
        }}
        aria-disabled={!workshopId}
        className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 py-3 text-white font-medium transition-colors ${
          workshopId
            ? 'bg-[#1B2A4A] hover:bg-[#24365C]'
            : 'bg-gray-300 cursor-not-allowed'
        }`}
      >
        Comprar con verificación
      </a>

      {!workshopId && (
        <p className="text-xs text-[#1B2A4A] text-center font-medium">
          Selecciona un taller arriba para activar el botón
        </p>
      )}

      {price > 0 && (
        <p className="text-[11px] text-gray-400 text-center">
          La tarifa de revisión ($350 MXN) se descuenta del precio si compras.
        </p>
      )}
    </div>
  );
}