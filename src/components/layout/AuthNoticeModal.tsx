// src/components/layout/AuthNoticeModal.tsx
'use client';

import Link from 'next/link';

type Props = {
  open: boolean;
  onClose: () => void;
};

export function AuthNoticeModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-notice-title"
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2
            id="auth-notice-title"
            className="text-base sm:text-lg font-bold text-[#1B2A4A]"
          >
            Antes de empezar
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex items-center justify-center w-8 h-8 rounded-full text-gray-500 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm text-gray-700">
          <p>
            <strong className="text-[#1B2A4A]">MarketMotos no retiene dinero.</strong> El
            pago de la moto es directo entre comprador y vendedor en el taller aliado.
          </p>
          <p>
            La revisión la cobra directamente el taller. Si compras, la tarifa se descuenta
            del precio; si no compras, no se reembolsa.
          </p>
          <p>
            MarketMotos no es una garantía mecánica ni un seguro. La revisión la realiza el
            taller aliado y el dictamen es responsabilidad del taller.
          </p>
        </div>

        <div className="mt-4 rounded-lg bg-[#F1F4F9] border border-[#C9D3E3] p-3 text-xs text-gray-600">
          <p>
            ¿Quieres saber más? Lee nuestras{' '}
            <Link href="/faq" className="text-[#1B2A4A] hover:underline font-medium">
              Preguntas Frecuentes
            </Link>{' '}
            o revisa nuestros{' '}
            <Link href="/terminos" className="text-[#1B2A4A] hover:underline font-medium">
              Términos y Condiciones
            </Link>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-[#1B2A4A] px-4 py-3 text-white font-bold hover:bg-[#24365C] transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}