// src/lib/format.ts
export function formatPrice(n: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatMileage(n: number): string {
  return `${new Intl.NumberFormat('es-MX').format(n)} km`;
}

export function buildWhatsAppLink(phone: string, motoTitle: string): string {
  const clean = phone.replace(/\D/g, '');
  const message = `Hola, vi tu moto ${motoTitle} en MarketMotos y me interesa. ¿Sigue disponible?`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}