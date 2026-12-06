// src/components/layout/Header.tsx
import Link from 'next/link';
import type { AuthUser } from '@/types';

export function Header({ session }: { session: AuthUser | null }) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-brand-600">
          MarketMotos
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {session ? (
            <>
              <Link
                href="/publicar"
                className="rounded-md bg-brand-600 px-3 py-1.5 text-white font-medium hover:bg-brand-700"
              >
                Publicar moto
              </Link>
              <Link href="/mis-motos" className="hover:text-brand-600">
                Mis motos
              </Link>
              <Link href="/perfil" className="hover:text-brand-600">
                Mi perfil
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-brand-600">
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-brand-600 px-3 py-1.5 text-white font-medium hover:bg-brand-700"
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