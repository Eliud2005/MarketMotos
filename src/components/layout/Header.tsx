// src/components/layout/Header.tsx
import Link from 'next/link';
import Image from 'next/image';
import type { AuthUser } from '@/types';

export function Header({ session }: { session: AuthUser | null }) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Image
            src="/isotipo.png"
            alt="MarketMotos"
            width={40}
            height={40}
            className="w-10 h-10 object-contain"
            priority
          />
          <span className="font-bold text-xl text-orange-600 hidden sm:inline">
            MarketMotos
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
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
      </div>
    </header>
  );
}