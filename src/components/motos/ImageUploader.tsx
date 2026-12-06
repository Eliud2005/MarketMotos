// src/components/motos/ImageUploader.tsx
'use client';

import { CldUploadWidget } from 'next-cloudinary';
import Image from 'next/image';

interface Props {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
}

const MAX_DEFAULT = 8;

export function ImageUploader({ images, onChange, max = MAX_DEFAULT }: Props) {
  const full = images.length >= max;

  function addUrl(url: string) {
    if (images.includes(url)) return;
    if (images.length >= max) return;
    onChange([...images, url]);
  }

  function removeAt(i: number) {
    onChange(images.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium">
          Fotos ({images.length}/{max})
        </label>
        {full && <span className="text-xs text-gray-500">Máximo alcanzado</span>}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((url, i) => (
            <div
              key={url}
              className="relative aspect-square rounded-md overflow-hidden bg-gray-100"
            >
              <Image
                src={url}
                alt={`Foto ${i + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-1 right-1 rounded-full bg-black/60 text-white text-xs w-6 h-6 flex items-center justify-center hover:bg-black/80"
                aria-label="Eliminar foto"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {!full && (
        <CldUploadWidget
          uploadPreset="marketmotos_preset"
          options={{
            maxFiles: max - images.length,
            sources: ['local', 'camera', 'url'],
            multiple: true,
            clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
            maxFileSize: 5_000_000,
          }}
          onSuccess={(result) => {
            if (
              typeof result.info === 'object' &&
              result.info &&
              'secure_url' in result.info &&
              typeof result.info.secure_url === 'string'
            ) {
              addUrl(result.info.secure_url);
            }
          }}
        >
          {({ open }) => (
            <button
              type="button"
              onClick={() => open()}
              className="w-full rounded-md border-2 border-dashed border-gray-300 py-6 text-sm text-gray-600 hover:border-brand-500 hover:text-brand-600 transition-colors"
            >
              + Subir fotos (o arrastra aquí)
            </button>
          )}
        </CldUploadWidget>
      )}
    </div>
  );
}