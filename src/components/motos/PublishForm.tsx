// src/components/motos/PublishForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageUploader } from './ImageUploader';

const MUNICIPALITIES = [
  'Ocotlán de Morelos',
  'Oaxaca de Juárez',
  'Zimatlán de Álvarez',
  'Ejutla de Crespo',
  'San Martín Tilcajete',
  'Otra',
];

interface Props {
  defaultMunicipality: string;
  motoId?: string;
  defaultValues?: {
    brand: string;
    model: string;
    year: number;
    plateNumber: string;
    identificationNumber: string;
    price: number;
    mileage: number;
    engineCc: number;
    features: string[];
    description: string;
    images: string[];
    municipality: string;
  };
}

export function PublishForm({ defaultMunicipality, motoId, defaultValues }: Props) {
  const router = useRouter();
  const isEdit = Boolean(motoId);

  const [form, setForm] = useState({
    brand: defaultValues?.brand ?? '',
    model: defaultValues?.model ?? '',
    year: String(defaultValues?.year ?? new Date().getFullYear() - 1),
    plateNumber: defaultValues?.plateNumber ?? '',
    identificationNumber: defaultValues?.identificationNumber ?? '',
    price: String(defaultValues?.price ?? ''),
    mileage: String(defaultValues?.mileage ?? ''),
    engineCc: String(defaultValues?.engineCc ?? ''),
    featuresInput: defaultValues?.features?.join(', ') ?? '',
    description: defaultValues?.description ?? '',
    municipality: defaultValues?.municipality ?? defaultMunicipality ?? MUNICIPALITIES[0],
  });
  const [images, setImages] = useState<string[]>(defaultValues?.images ?? []);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: typeof form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (images.length < 1) {
      setError('Debes subir al menos 1 foto');
      return;
    }

    const features = form.featuresInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      plateNumber: form.plateNumber.toUpperCase(),
      identificationNumber: form.identificationNumber.toUpperCase(),
      price: Number(form.price),
      mileage: Number(form.mileage),
      engineCc: Number(form.engineCc) || 150,
      features,
      description: form.description,
      images,
      municipality: form.municipality,
    };

    setLoading(true);
    try {
      const res = await fetch(
        isEdit ? `/api/motos/${motoId}` : '/api/motos',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error al guardar la moto');
        return;
      }
      router.push(isEdit ? `/motos/${motoId}` : `/motos/${data.moto._id}`);
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Marca" required>
          <input
            type="text"
            value={form.brand}
            onChange={(e) => update('brand', e.target.value)}
            required
            placeholder="Honda"
            className="input"
          />
        </Field>
        <Field label="Modelo" required>
          <input
            type="text"
            value={form.model}
            onChange={(e) => update('model', e.target.value)}
            required
            placeholder="CB190R"
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Año" required>
          <input
            type="number"
            value={form.year}
            onChange={(e) => update('year', e.target.value)}
            required
            min={1980}
            max={new Date().getFullYear() + 1}
            className="input"
          />
        </Field>
        <Field label="Cilindrada (cc)" required>
          <input
            type="number"
            value={form.engineCc}
            onChange={(e) => update('engineCc', e.target.value)}
            required
            min={50}
            max={2000}
            placeholder="190"
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Precio (MXN)" required>
          <input
            type="number"
            value={form.price}
            onChange={(e) => update('price', e.target.value)}
            required
            min={1000}
            placeholder="42000"
            className="input"
          />
        </Field>
        <Field label="Kilometraje" required>
          <input
            type="number"
            value={form.mileage}
            onChange={(e) => update('mileage', e.target.value)}
            required
            min={0}
            placeholder="18500"
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Placa" required>
          <input
            type="text"
            value={form.plateNumber}
            onChange={(e) => update('plateNumber', e.target.value.toUpperCase())}
            required
            placeholder="78XYZ9"
            className="input"
          />
        </Field>
        <Field label="Número de serie (NIV)" required>
          <input
            type="text"
            value={form.identificationNumber}
            onChange={(e) =>
              update('identificationNumber', e.target.value.toUpperCase())
            }
            required
            placeholder="9C2KC2200NR001234"
            className="input"
          />
        </Field>
      </div>
      <p className="text-xs text-gray-500 -mt-2">
        🔒 La placa y el NIV solo se usan para verificación con talleres. Nunca
        aparecen en el catálogo público.
      </p>

      <Field label="Municipio" required>
        <select
          value={form.municipality}
          onChange={(e) => update('municipality', e.target.value)}
          required
          className="input bg-white"
        >
          {MUNICIPALITIES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Características (separadas por coma)">
        <input
          type="text"
          value={form.featuresInput}
          onChange={(e) => update('featuresInput', e.target.value)}
          placeholder="ABS, arranque eléctrico, tablero digital"
          className="input"
        />
      </Field>

      <Field label="Descripción" required>
        <textarea
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          required
          rows={4}
          maxLength={1500}
          placeholder="Un solo dueño, servicios al día…"
          className="input resize-none"
        />
      </Field>

      <ImageUploader images={images} onChange={setImages} max={8} />

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-orange-600 px-4 py-3 text-white font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors"
      >
        {loading
          ? 'Guardando…'
          : isEdit
            ? 'Guardar cambios'
            : 'Publicar moto'}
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

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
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