// src/components/motos/BuyModal.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { WorkshopSelector } from './WorkshopSelector';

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
  disabled?: boolean;
  variant?: 'default' | 'sticky';
};

export function BuyModal({
  workshops,
  phone,
  motoTitle,
  price,
  priceFormatted,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className={`flex items-center justify-center gap-2 w-full rounded-xl px-4 py-3 text-white font-bold transition-colors ${
          disabled
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-[#25D366] hover:bg-[#1EBE5D]'
        }`}
      >
        <WhatsAppIcon />
        Contactar por WhatsApp
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="flex items-center justify-center w-8 h-8 rounded-full text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <ol className="space-y-2 text-xs text-gray-700 mb-4">
              <li className="flex gap-2">
                <span className="font-bold text-[#1B2A4A]">1.</span>
                <span>Elige un taller aliado para la revisión y el encuentro.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#1B2A4A]">2.</span>
                <span>Abre WhatsApp con el taller ya incluido.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#1B2A4A]">3.</span>
                <span>
                  Paga la revisión directo al taller (<strong>$350 MXN</strong> aprox.).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#1B2A4A]">4.</span>
                <span>
                  Si compras, se descuenta del precio. Si no compras, no se reembolsa.
                </span>
              </li>
            </ol>

            {workshops.length > 0 ? (
              <WorkshopSelector
                workshops={workshops}
                phone={phone}
                motoTitle={motoTitle}
                price={price}
                priceFormatted={priceFormatted}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-[#C9D3E3] bg-[#F1F4F9] p-4 text-center">
                <p className="text-sm font-semibold text-[#1B2A4A]">
                  Aún no hay talleres aliados en tu zona
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Estamos sumando talleres en Ocotlán y alrededores.
                </p>
              </div>
            )}

            <details className="mt-4 rounded-lg bg-white border border-[#C9D3E3] p-3 text-xs text-gray-600">
              <summary className="cursor-pointer font-medium text-[#1B2A4A]">
                ¿Quieres saber más antes de comprar?
              </summary>
              <div className="mt-2 space-y-2">
                <p>
                  Para que la compra sea segura, lo ideal es hacer el encuentro en un taller
                  aliado y pagar la revisión ahí.
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Si no es en un taller aliado, pierdes el punto de encuentro seguro.</li>
                  <li>Si no se paga la revisión, no hay dictamen técnico ni registro.</li>
                  <li>
                    MarketMotos no retiene dinero ni participa en el pago; cualquier
                    problema es responsabilidad de comprador y vendedor.
                  </li>
                </ul>
                <p className="pt-2 border-t border-[#C9D3E3]">
                  ¿Tienes más preguntas? Lee nuestras{' '}
                  <Link href="/faq" className="text-[#1B2A4A] hover:underline font-medium">
                    Preguntas Frecuentes
                  </Link>{' '}
                  o revisa nuestros{' '}
                  <Link href="/terminos" className="text-[#1B2A4A] hover:underline font-medium">
                    Términos y Condiciones
                  </Link>
                  ,{' '}
                  <Link href="/privacidad" className="text-[#1B2A4A] hover:underline font-medium">
                    Aviso de Privacidad
                  </Link>{' '}
                  y{' '}
                  <Link href="/legal" className="text-[#1B2A4A] hover:underline font-medium">
                    Legal
                  </Link>
                  .
                </p>
              </div>
            </details>
          </div>
        </div>
      )}
    </>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className="w-5 h-5 fill-current"
      aria-hidden
    >
      <path d="M16.004 3C9.383 3 4 8.383 4 15.004c0 2.646.867 5.09 2.332 7.07L4 29l7.13-2.285A11.94 11.94 0 0016.004 27C22.625 27 28 21.617 28 15.004 28 8.383 22.625 3 16.004 3zm0 21.6c-2.02 0-3.93-.55-5.58-1.57l-.4-.24-4.23 1.355 1.38-4.02-.26-.42a9.56 9.56 0 01-1.47-5.10c0-5.29 4.3-9.59 9.59-9.59 5.29 0 9.59 4.3 9.59 9.59 0 5.29-4.3 9.59-9.59 9.59zm5.27-7.18c-.29-.15-1.7-.84-1.96-.94-.26-.1-.45-.15-.64.15-.19.29-.74.94-.91 1.13-.17.19-.34.21-.63.07-.29-.15-1.22-.45-2.32-1.43-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.19-.29.29-.48.1-.19.05-.36-.02-.51-.07-.15-.64-1.55-.88-2.12-.23-.56-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 0-.98 1.22 0 1.22.88 2.4 1 2.57.12.17 1.73 2.64 4.2 3.7.59.25 1.05.4 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.7-.69 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.34z" />
    </svg>
  );
}