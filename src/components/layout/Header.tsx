// src/components/layout/Header.tsx
import Link from 'next/link';
import type { AuthUser } from '@/types';

export function Header({ session }: { session: AuthUser | null }) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-orange-600">
          MarketMotos
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/talleres" className="text-gray-700 hover:text-orange-600">
            Talleres
          </Link>

          {session ? (
            <>
              <Link href="/perfil" className="text-gray-700 hover:text-orange-600">
                Mi perfil
              </Link>
              <Link
                href="/publicar"
                className="rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 transition-colors"
              >
                Publicar moto
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-700 hover:text-orange-600">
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