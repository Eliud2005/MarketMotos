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

export function buildWhatsAppBuyLink(
  phone: string,
  motoTitle: string,
  price: number
): string {
  const clean = phone.replace(/\D/g, '');
  const message = `Hola, me interesa comprar tu moto ${motoTitle} (${formatPrice(price)}) que vi en MarketMotos. Quiero hacer la revisión en un taller aliado antes de comprar. Entiendo que la revisión cuesta aproximadamente $350 MXN, que se descuenta del precio si compro, y no se reembolsa si no compro. ¿Te parece si nos vemos ahí?`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}