// Lógica de Wompi que corre SOLO en el servidor (Vercel Functions / middleware de Vite en dev).
// El secreto de integridad vive en variables de entorno y nunca llega al navegador.
import { createHash, randomBytes } from 'node:crypto';
import { PRODUCTS, DEPARTAMENTOS, MAX_QTY_PER_ITEM } from '../../src/data/products.js';

const CURRENCY = 'COP';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function config() {
  const publicKey = process.env.WOMPI_PUBLIC_KEY;
  const integritySecret = process.env.WOMPI_INTEGRITY_SECRET;
  if (!publicKey || !integritySecret) {
    throw new HttpError(500, 'Pasarela no configurada: faltan WOMPI_PUBLIC_KEY / WOMPI_INTEGRITY_SECRET.');
  }
  const apiBase = publicKey.startsWith('pub_test_')
    ? 'https://sandbox.wompi.co/v1'
    : 'https://production.wompi.co/v1';
  return { publicKey, integritySecret, apiBase };
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Recalcula el pedido con los precios del catálogo del servidor.
export function priceOrder(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw new HttpError(400, 'El carrito está vacío o no es válido.');
  }
  const items = rawItems.map((raw) => {
    const product = PRODUCTS.find((p) => p.id === raw?.id);
    if (!product) throw new HttpError(400, 'Producto no encontrado en el catálogo.');
    if (!Number.isInteger(product.price) || product.price <= 0) {
      throw new HttpError(400, `${product.name} se cotiza por WhatsApp y no se puede pagar en línea.`);
    }
    const qty = Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
      throw new HttpError(400, `Cantidad no válida para ${product.name}.`);
    }
    if (!product.colors.includes(raw.color)) throw new HttpError(400, `Color no válido para ${product.name}.`);
    if (!product.sizes.includes(raw.size)) throw new HttpError(400, `Talla no válida para ${product.name}.`);
    return { id: product.id, name: product.name, color: raw.color, size: raw.size, qty, unitPrice: product.price };
  });
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  return { items, total, amountInCents: total * 100 };
}

export function validateShipping(raw = {}) {
  const s = {
    fullName: str(raw.fullName, 80),
    phone: str(raw.phone, 20).replace(/\D/g, ''),
    email: str(raw.email, 100),
    department: str(raw.department, 40),
    city: str(raw.city, 60),
    address: str(raw.address, 120),
    complement: str(raw.complement, 80),
  };
  if (s.fullName.length < 3) throw new HttpError(400, 'Nombre completo requerido.');
  if (!/^3\d{9}$/.test(s.phone)) throw new HttpError(400, 'Celular colombiano de 10 dígitos requerido.');
  if (s.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) throw new HttpError(400, 'Correo no válido.');
  if (!DEPARTAMENTOS.includes(s.department)) throw new HttpError(400, 'Departamento no válido.');
  if (s.city.length < 2) throw new HttpError(400, 'Ciudad o municipio requerido.');
  if (s.address.length < 5) throw new HttpError(400, 'Dirección completa requerida.');
  return s;
}

export function integritySignature(reference, amountInCents, currency, secret) {
  return createHash('sha256').update(`${reference}${amountInCents}${currency}${secret}`).digest('hex');
}

export function createCheckout({ items: rawItems, shipping: rawShipping, redirectUrl }) {
  const { publicKey, integritySecret } = config();
  const { items, total, amountInCents } = priceOrder(rawItems);
  const shipping = validateShipping(rawShipping);

  let redirect;
  try {
    const u = new URL(redirectUrl);
    if (u.protocol !== 'https:' && u.hostname !== 'localhost') throw new Error();
    redirect = `${u.origin}${u.pathname}`;
  } catch {
    throw new HttpError(400, 'redirectUrl no válida.');
  }

  const reference = `N23-${Date.now()}-${randomBytes(3).toString('hex')}`;
  const signature = integritySignature(reference, amountInCents, CURRENCY, integritySecret);

  const addressLine2 = shipping.complement || undefined;
  const params = [
    ['public-key', publicKey],
    ['currency', CURRENCY],
    ['amount-in-cents', amountInCents],
    ['reference', reference],
    ['signature:integrity', signature],
    ['redirect-url', redirect],
    ['customer-data:full-name', shipping.fullName],
    ['customer-data:phone-number', shipping.phone],
    ['customer-data:phone-number-prefix', '+57'],
    ['customer-data:email', shipping.email || undefined],
    ['shipping-address:name', shipping.fullName],
    ['shipping-address:phone-number', shipping.phone],
    ['shipping-address:address-line-1', shipping.address],
    ['shipping-address:address-line-2', addressLine2],
    ['shipping-address:city', shipping.city],
    ['shipping-address:region', shipping.department],
    ['shipping-address:country', 'CO'],
  ];
  // Wompi espera las llaves con ":" literal (p.ej. signature:integrity); solo se codifican los valores.
  const query = params
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');

  return {
    checkoutUrl: `https://checkout.wompi.co/p/?${query}`,
    reference,
    amountInCents,
    total,
    items,
    shipping,
  };
}

// Consulta el estado real de una transacción en la API pública de Wompi.
export async function getTransaction(id) {
  if (typeof id !== 'string' || !/^[\w-]{5,64}$/.test(id)) {
    throw new HttpError(400, 'Id de transacción no válido.');
  }
  const { apiBase } = config();
  const resp = await fetch(`${apiBase}/transactions/${encodeURIComponent(id)}`);
  if (resp.status === 404) throw new HttpError(404, 'Transacción no encontrada.');
  if (!resp.ok) throw new HttpError(502, 'No se pudo consultar Wompi.');
  const { data } = await resp.json();
  return {
    id: data.id,
    status: data.status, // APPROVED | DECLINED | VOIDED | ERROR | PENDING
    statusMessage: data.status_message || null,
    reference: data.reference,
    amountInCents: data.amount_in_cents,
    currency: data.currency,
    paymentMethodType: data.payment_method_type,
    createdAt: data.created_at,
  };
}
