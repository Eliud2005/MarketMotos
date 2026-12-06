// src/app/login/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = { title: 'Iniciar sesión' };

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center text-orange-600">
          MarketMotos
        </h1>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">
            Iniciar sesión
          </h2>
          <Suspense fallback={<p className="text-sm text-gray-500">Cargando…</p>}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-4 text-sm text-center text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link
            href="/register"
            className="text-orange-600 hover:text-orange-700 hover:underline font-medium"
          >
            Crear una
          </Link>
        </p>
      </div>
    </main>
  );
}