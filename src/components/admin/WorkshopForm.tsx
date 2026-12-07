// src/components/admin/WorkshopForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  workshopId?: string;
  defaultValues?: {
    name: string;
    municipality: string;
    address: string;
    phone: string;
    whatsapp: string;
    lat: number;
    lng: number;
    services: string[];
    horario: string;
    isVerified: boolean;
    isActive: boolean;
  };
}

export function WorkshopForm({ workshopId, defaultValues }: Props) {
  const router = useRouter();
  const isEdit = Boolean(workshopId);

  const [form, setForm] = useState({
    name: defaultValues?.name ?? '',
    municipality: defaultValues?.municipality ?? '',
    address: defaultValues?.address ?? '',
    phone: defaultValues?.phone ?? '+52',
    whatsapp: defaultValues?.whatsapp ?? '+52',
    lat: String(defaultValues?.lat ?? ''),
    lng: String(defaultValues?.lng ?? ''),
    servicesInput: defaultValues?.services?.join(', ') ?? '',
    horario: defaultValues?.horario ?? '',
    isVerified: defaultValues?.isVerified ?? false,
    isActive: defaultValues?.isActive ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: typeof form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const services = form.servicesInput.split(',').map((s) => s.trim()).filter(Boolean);

    const payload = {
      name: form.name,
      municipality: form.municipality,
      address: form.address,
      phone: form.phone,
      whatsapp: form.whatsapp,
      location: {
        type: 'Point',
        coordinates: [Number(form.lng), Number(form.lat)],
      },
      services,
      horario: form.horario,
      isVerified: form.isVerified,
      isActive: form.isActive,
    };

    setLoading(true);
    try {
      const res = await fetch(
        isEdit ? `/api/admin/talleres/${workshopId}` : '/api/admin/talleres',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error al guardar el taller');
        return;
      }
      router.push('/admin/talleres');
      router.refresh();
    } catch {
      setError('Error de conexion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nombre" required>
          <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} required placeholder="Taller El Piston" className="input" />
        </Field>
        <Field label="Municipio" required>
          <input type="text" value={form.municipality} onChange={(e) => update('municipality', e.target.value)} required placeholder="Ocotlan de Morelos" className="input" />
        </Field>
      </div>

      <Field label="Direccion" required>
        <input type="text" value={form.address} onChange={(e) => update('address', e.target.value)} required placeholder="Calle Hidalgo #45" className="input" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Telefono" required>
          <input type="text" value={form.phone} onChange={(e) => update('phone', e.target.value)} required placeholder="+529511112233" className="input" />
        </Field>
        <Field label="WhatsApp" required>
          <input type="text" value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} required placeholder="+529511112233" className="input" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Latitud" required>
          <input type="number" step="any" value={form.lat} onChange={(e) => update('lat', e.target.value)} required placeholder="16.8784" className="input" />
        </Field>
        <Field label="Longitud" required>
          <input type="number" step="any" value={form.lng} onChange={(e) => update('lng', e.target.value)} required placeholder="-96.7384" className="input" />
        </Field>
      </div>
      <p className="text-xs text-gray-500 -mt-2">
        Busca las coordenadas en Google Maps: clic derecho sobre el punto → copiar lat/lng
      </p>

      <Field label="Horario" required>
        <input type="text" value={form.horario} onChange={(e) => update('horario', e.target.value)} required placeholder="Lun-Vie 9:00-18:00, Sab 9:00-14:00" className="input" />
      </Field>

      <Field label="Servicios (separados por coma)">
        <input type="text" value={form.servicesInput} onChange={(e) => update('servicesInput', e.target.value)} placeholder="verificacion, cambio de aceite, frenos" className="input" />
      </Field>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.isVerified} onChange={(e) => update('isVerified', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-orange-600" />
          <span className="text-sm text-gray-900">Verificado (puede validar motos)</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.isActive} onChange={(e) => update('isActive', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-orange-600" />
          <span className="text-sm text-gray-900">Activo</span>
        </label>
      </div>

      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <button type="submit" disabled={loading} className="w-full rounded-md bg-orange-600 px-4 py-3 text-white font-medium hover:bg-orange-700 disabled:opacity-50">
        {loading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear taller'}
      </button>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.375rem;
          border: 1px solid #d1d5db;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          background: white;
          color: #111827;
        }
        .input:focus {
          outline: none;
          border-color: #ea580c;
          box-shadow: 0 0 0 2px #fed7aa;
        }
      `}</style>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1 text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}