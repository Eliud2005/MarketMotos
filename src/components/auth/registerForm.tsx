// src/components/auth/RegisterForm.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const MUNICIPALITIES = [
  'Ocotlán de Morelos',
  'Oaxaca de Juárez',
  'Zimatlán de Álvarez',
  'Ejutla de Crespo',
  'San Martín Tilcajete',
  'Otra',
];

type Props = {
  onSuccess?: () => void;
};

export function RegisterForm({ onSuccess }: Props) {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '+52',
    password: '',
    confirmPassword: '',
    municipality: 'Ocotlán de Morelos',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (!/^\+52\d{10}$/.test(form.phone)) {
      setError('El teléfono debe tener el formato +52XXXXXXXXXX (10 dígitos)');
      return;
    }
    if (!acceptedTerms) {
      setError('Debes aceptar los Términos y Condiciones y el Aviso de Privacidad');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          municipality: form.municipality,
          acceptedTerms: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error al crear la cuenta');
        return;
      }

      // Si hay onSuccess, que la página decida (abrir modal, redirigir, etc.)
      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/perfil');
        router.refresh();
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:border-[#1B2A4A] focus:outline-none focus:ring-2 focus:ring-[#C9D3E3]';
  const labelClass = 'block text-sm font-medium mb-1 text-gray-700';

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            Nombre
          </label>
          <input
            id="firstName"
            type="text"
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            required
            autoComplete="given-name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Apellido
          </label>
          <input
            id="lastName"
            type="text"
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            required
            autoComplete="family-name"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          required
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          Teléfono (con +52)
        </label>
        <input
          id="phone"
          type="tel"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          required
          autoComplete="tel"
          placeholder="+529511234567"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="municipality" className={labelClass}>
          Municipio
        </label>
        <select
          id="municipality"
          value={form.municipality}
          onChange={(e) => update('municipality', e.target.value)}
          required
          className={inputClass}
        >
          {MUNICIPALITIES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className={labelClass}>
          Confirmar contraseña
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>

      <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#1B2A4A] focus:ring-[#1B2A4A] flex-shrink-0"
        />
        <span>
          Acepto los{' '}
          <Link
            href="/terminos"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B2A4A] hover:underline font-medium"
          >
            Términos y Condiciones
          </Link>{' '}
          y el{' '}
          <Link
            href="/privacidad"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B2A4A] hover:underline font-medium"
          >
            Aviso de Privacidad
          </Link>
          .
        </span>
      </label>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || !acceptedTerms}
        className="w-full rounded-md bg-[#1B2A4A] px-4 py-2.5 text-white font-medium hover:bg-[#24365C] disabled:opacity-50 transition-colors"
      >
        {loading ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
    </form>
  );
}