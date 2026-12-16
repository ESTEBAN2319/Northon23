// POST /api/wompi-checkout
// Body: { items: [{ id, color, size, qty }], shipping: {...}, redirectUrl }
// Devuelve la URL firmada del Web Checkout de Wompi con el monto calculado en el servidor.
import { createCheckout, HttpError } from './_lib/wompi.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { checkoutUrl, reference, amountInCents, total, items } = createCheckout(body);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ checkoutUrl, reference, amountInCents, total, items });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    return res.status(status).json({ error: status === 500 && !(err instanceof HttpError) ? 'Error interno.' : err.message });
  }
}
