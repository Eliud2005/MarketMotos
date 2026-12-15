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
        className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 py-3 text-white font-medium transition-colors ${
          disabled
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-[#1B2A4A] hover:bg-[#24365C]'
        }`}
      >
        Comprar con verificación
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="buy-modal-title"
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 id="buy-modal-title" className="text-lg font-bold text-[#1B2A4A]">
                  Compra con verificación
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {motoTitle} · {priceFormatted}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="flex items-center justify-center w-8 h-8 rounded-full text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <ol className="space-y-3 text-xs text-gray-700 mb-4">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1B2A4A] text-white text-[11px] font-bold flex items-center justify-center">
                  1
                </span>
                <div>
                  <p className="font-medium text-gray-900">Elige un taller aliado</p>
                  <p className="text-gray-600 mt-0.5">
                    Selecciona el taller donde se hará la revisión y el encuentro.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1B2A4A] text-white text-[11px] font-bold flex items-center justify-center">
                  2
                </span>
                <div>
                  <p className="font-medium text-gray-900">Contacta al vendedor</p>
                  <p className="text-gray-600 mt-0.5">
                    Pulsa <strong>“Comprar con verificación”</strong> y se abrirá WhatsApp
                    con el taller ya incluido.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1B2A4A] text-white text-[11px] font-bold flex items-center justify-center">
                  3
                </span>
                <div>
                  <p className="font-medium text-gray-900">Paga la revisión en el taller</p>
                  <p className="text-gray-600 mt-0.5">
                    El comprador paga directamente al taller aproximadamente{' '}
                    <strong>$350 MXN</strong>.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1B2A4A] text-white text-[11px] font-bold flex items-center justify-center">
                  4
                </span>
                <div>
                  <p className="font-medium text-gray-900">Decide y cierra el trato</p>
                  <p className="text-gray-600 mt-0.5">
                    Si compras, la tarifa de revisión{' '}
                    <strong>se descuenta del precio</strong>. Si no compras,{' '}
                    <strong>no se reembolsa</strong>.
                  </p>
                </div>
              </li>
            </ol>

            <div className="rounded-md bg-[#F1F4F9] border border-[#C9D3E3] p-3 text-xs text-gray-600 mb-4">
              <p>
                <strong className="text-[#1B2A4A]">Importante:</strong> MarketMotos no
                retiene dinero. El pago de la moto es directo entre comprador y vendedor en
                el taller.
              </p>
            </div>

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
                <p className="text-sm font-medium text-[#1B2A4A]">
                  Aún no hay talleres aliados en tu zona
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Estamos sumando talleres en Ocotlán y alrededores. Mientras tanto, puedes
                  contactar al vendedor por WhatsApp.
                </p>
                <a
                  href={`https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hola, me interesa tu moto ${motoTitle} (${priceFormatted}) que vi en MarketMotos. ¿Sigue disponible?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block rounded-lg bg-[#1B2A4A] px-4 py-2 text-white text-sm font-medium hover:bg-[#24365C]"
                >
                  Contactar al vendedor
                </a>
              </div>
            )}

            <details className="mt-4 rounded-md bg-white border border-[#C9D3E3] p-3 text-xs text-gray-600">
              <summary className="cursor-pointer font-medium text-[#1B2A4A]">
            ¿Quieres saber más antes de comprar?
              </summary>

              <div className="mt-2 space-y-3">
                <div>
                  <p className="font-medium text-gray-900">
                    ¿Qué pasa si no hago el encuentro en el taller o no pago la verificación?
                  </p>
                  <p className="mt-1">
                    MarketMotos no puede protegerte si el trato se hace por fuera.
                  </p>
                  <ul className="list-disc list-inside space-y-1 mt-1">
                    <li>
                      Si el encuentro no es en un taller aliado, pierdes el{' '}
                      <strong>punto de encuentro seguro</strong> y la plataforma no tiene
                      forma de verificar que la moto esté en buen estado.
                    </li>
                    <li>
                      Si no se paga la revisión en el taller,{' '}
                      <strong>no hay dictamen técnico ni registro</strong> de que la moto
                      no tenga fallas ocultas o reporte de robo.
                    </li>
                    <li>
                      La <strong>revisión registrada</strong> solo aplica cuando se hace en
                      un taller aliado y queda documentada.
                    </li>
                    <li>
                      MarketMotos <strong>no retiene dinero ni participa en el pago</strong>.
                      Si el trato se hace por fuera, cualquier problema (estafa, falla
                      mecánica, documentación irregular) es responsabilidad de comprador y
                      vendedor.
                    </li>
                  </ul>
                  <p className="mt-1">
                    <strong>En resumen:</strong> puedes hacer el trato por fuera, pero
                    pierdes la protección, la verificación y el registro de la plataforma.
                    El taller aliado es lo que hace que la compra sea segura.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#C9D3E3]">
                  <p>
                    ¿Tienes más preguntas? Lee nuestras{' '}
                    <Link
                      href="/faq"
                      className="text-[#1B2A4A] hover:underline font-medium"
                    >
                      Preguntas Frecuentes
                    </Link>{' '}
                    o revisa nuestros{' '}
                    <Link
                      href="/terminos"
                      className="text-[#1B2A4A] hover:underline font-medium"
                    >
                      Términos y Condiciones
                    </Link>
                    ,{' '}
                    <Link
                      href="/privacidad"
                      className="text-[#1B2A4A] hover:underline font-medium"
                    >
                      Aviso de Privacidad
                    </Link>{' '}
                    y{' '}
                    <Link
                      href="/legal"
                      className="text-[#1B2A4A] hover:underline font-medium"
                    >
                      Legal
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </details>
          </div>
        </div>
      )}
    </>
  );
}