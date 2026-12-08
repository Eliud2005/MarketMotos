// src/app/register/page.tsx
import Link from 'next/link';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata = { title: 'Crear cuenta' };

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center text-orange-600">
          MarketMotos
        </h1>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">
            Crear cuenta
          </h2>
          <RegisterForm />
        </div>
        <p className="mt-4 text-sm text-center text-gray-600">
          ¿Ya tienes cuenta?{' '}
          <Link
            href="/login"
            className="text-orange-600 hover:text-orange-700 hover:underline font-medium"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </main>
  );
}