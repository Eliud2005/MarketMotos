// src/components/layout/Footer.tsx
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marca */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="text-base font-bold text-white hover:text-orange-400 transition-colors"
            >
              MarketMotos
            </Link>
            <p className="mt-1.5 text-xs text-gray-400 leading-snug">
              Compraventa segura de motos seminuevas en Ocotlán de Morelos y
              alrededores. Sin comisiones, sin retención de dinero.
            </p>
          </div>

          {/* Espacio vacío intencional (mantiene la separación en el grid) */}
          <div className="hidden lg:block" aria-hidden="true" />

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Legal
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="/terminos" className="hover:text-white transition-colors">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="hover:text-white transition-colors">
                  Aviso de Privacidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Soporte */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Soporte
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="/reportar" className="hover:text-white transition-colors">
                  Ayúdanos a mejorar
                </Link>
              </li>
              <li>
                <a
                  href="mailto:contacto@marketmotos.mx"
                  className="hover:text-white transition-colors"
                >
                  contacto@marketmotos.mx
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="mt-5 pt-4 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} MarketMotos · Hecho en Oaxaca por
            DiamondCode
          </p>
          <p>Ocotlán de Morelos, Oaxaca · México</p>
        </div>
      </div>
    </footer>
  );
}