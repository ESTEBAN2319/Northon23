// GET /api/wompi-transaction?id=<id que Wompi agrega al redirect-url>
// Devuelve el estado real de la transacción (APPROVED, DECLINED, VOIDED, ERROR, PENDING).
import { getTransaction, HttpError } from './_lib/wompi.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método no permitido.' });
  }
  try {
    const tx = await getTransaction(req.query?.id);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(tx);
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    return res.status(status).json({ error: err instanceof HttpError ? err.message : 'Error interno.' });
  }
}
