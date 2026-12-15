// src/components/layout/Header.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthUser } from '@/types';

export function Header({ session }: { session: AuthUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Solo mostrar botón atrás si NO estamos en la home
  const showBackButton = pathname !== '/';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between gap-2">
        {/* Izquierda: back + logo */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Botón atrás (solo móvil y fuera de la home) */}
          {showBackButton && (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Volver atrás"
              title="Volver atrás"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
                aria-hidden
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
          )}

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group flex-shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <Image
              src="/isotipo.png"
              alt="MarketMotos"
              width={40}
              height={40}
              className="w-9 h-9 sm:w-10 sm:h-10 object-contain"
              priority
            />
            <span className="font-bold text-lg sm:text-xl text-orange-600 hidden sm:inline">
              MarketMotos
            </span>
          </Link>
        </div>

        {/* Navegación desktop */}
        <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
          <Link
            href="/talleres"
            className="text-gray-700 hover:text-orange-600 transition-colors"
          >
            Talleres
          </Link>

          {session ? (
            <>
              <Link
                href="/publicar"
                className="rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 transition-colors"
              >
                Publicar moto
              </Link>
              <Link
                href="/perfil"
                aria-label="Mi perfil"
                title="Mi perfil"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 hover:bg-orange-100 text-gray-700 hover:text-orange-600 transition-colors"
              >
                <UserIcon />
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-gray-700 hover:text-orange-600 transition-colors"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 transition-colors"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </nav>

        {/* Botón hamburguesa (solo móvil) */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
        >
          {mobileOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
              aria-hidden
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
              aria-hidden
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Menú móvil desplegable */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <nav className="px-4 py-3 space-y-2">
            <Link
              href="/talleres"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
            >
              Talleres
            </Link>

            {session ? (
              <>
                <Link
                  href="/publicar"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-orange-600 px-3 py-2.5 text-base font-medium text-white hover:bg-orange-700 transition-colors text-center"
                >
                  Publicar moto
                </Link>
                <Link
                  href="/perfil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  <UserIcon />
                  Mi perfil
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-orange-600 px-3 py-2.5 text-base font-medium text-white hover:bg-orange-700 transition-colors text-center"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function UserIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z"
        clipRule="evenodd"
      />
    </svg>
  );
}