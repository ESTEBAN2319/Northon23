import React, { useEffect, useRef, useState } from 'react';
import {
  X, Check, CreditCard, QrCode, Landmark, Banknote, ArrowRight, ExternalLink,
  Minus, Plus, Loader2, AlertTriangle, Clock, Truck, MessageCircle, ChevronRight, ShieldCheck
} from 'lucide-react';
import { PRODUCTS, DEPARTAMENTOS, MAX_QTY_PER_ITEM } from '../data/products.js';
import { CONTACTS, Button, ProductImage, formatCOP, openWhatsApp } from './ui.jsx';

// La firma de Wompi se genera en el servidor (api/wompi-checkout.js). Aquí no hay credenciales.

export const STORAGE = {
  cart: 'n23_cart',
  shipping: 'n23_shipping',
  pending: 'n23_pending_order',
};

const EMPTY_SHIPPING = { fullName: '', phone: '', email: '', department: '', city: '', address: '', complement: '' };

export const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const cop = (n) => `${formatCOP(n)} COP`;

function validateShipping(s) {
  const errors = {};
  if (s.fullName.trim().length < 3) errors.fullName = 'Ingresa tu nombre completo.';
  if (!/^3\d{9}$/.test(s.phone.replace(/\D/g, ''))) errors.phone = 'Celular de 10 dígitos (ej: 3001234567).';
  if (s.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) errors.email = 'Correo no válido.';
  if (!s.department) errors.department = 'Selecciona el departamento.';
  if (s.city.trim().length < 2) errors.city = 'Ingresa la ciudad o municipio.';
  if (s.address.trim().length < 5) errors.address = 'Ingresa la dirección completa.';
  return errors;
}

function orderText({ title, items, total, shipping, contact, extra = [] }) {
  const lines = [
    `*${title} - NORTHON23*`,
    '----------------------------------',
    ...extra,
    `*Atendido por:* ${contact.name}`,
    '',
    '*RESUMEN DE COMPRA:*',
    ...items.map(i => `- ${i.qty} x ${i.name} (${i.color}, Talla ${i.size}): ${cop(i.unitPrice * i.qty)}`),
    '',
    `*TOTAL:* ${cop(total)}`,
  ];
  if (shipping) {
    lines.push(
      '',
      '*DATOS DE ENVÍO:*',
      `Nombre: ${shipping.fullName}`,
      `Celular: ${shipping.phone}`,
      ...(shipping.email ? [`Correo: ${shipping.email}`] : []),
      `Departamento: ${shipping.department}`,
      `Ciudad/Municipio: ${shipping.city}`,
      `Dirección: ${shipping.address}`,
      ...(shipping.complement ? [`Complemento: ${shipping.complement}`] : []),
    );
  }
  return lines.join('\n');
}

function Field({ label, error, optional, children }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/60 mb-1">
        {label} {optional && <span className="normal-case tracking-normal text-ink/40">(opcional)</span>}
      </label>
      {children}
      {error && <p className="text-[11px] text-red-600 mt-1">{error}</p>}
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full bg-white border ${hasError ? 'border-red-500' : 'border-ink/20'} px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none`;

const STEPS = ['cart', 'shipping', 'payment'];
const STEP_LABEL = { cart: 'Carrito', shipping: 'Envío', payment: 'Pago' };

export default function CartDrawer({ cart, setCart, isOpen, setIsOpen, step, setStep }) {
  const [paymentMethod, setPaymentMethod] = useState('pse');
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0]);
  const [shipping, setShipping] = useState(() => ({ ...EMPTY_SHIPPING, ...readStorage(STORAGE.shipping, {}) }));
  const [shippingErrors, setShippingErrors] = useState({});
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState('');
  // { kind: 'checking' | 'wompi' | 'whatsapp', tx?, order?, error? }
  const [result, setResult] = useState(null);
  const pollRef = useRef(null);
  // Se lee una sola vez: el efecto puede ejecutarse dos veces (StrictMode) y la URL se limpia en el primero.
  const [returnTxId] = useState(() => new URLSearchParams(window.location.search).get('id'));

  useEffect(() => {
    localStorage.setItem(STORAGE.shipping, JSON.stringify(shipping));
  }, [shipping]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  });

  // Retorno desde Wompi: ?id=<transacción>. Se consulta el estado real antes de dar la compra por buena.
  useEffect(() => {
    const txId = returnTxId;
    if (!txId) return;

    window.history.replaceState({}, '', window.location.pathname + window.location.hash);

    const pending = readStorage(STORAGE.pending, null);
    setResult({ kind: 'checking' });
    setStep('result');
    setIsOpen(true);

    let attempts = 0;
    let cancelled = false;

    const check = async () => {
      attempts += 1;
      try {
        const resp = await fetch(`/api/wompi-transaction?id=${encodeURIComponent(txId)}`);
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'No se pudo verificar el pago.');
        if (cancelled) return;

        const order = pending && pending.reference === data.reference ? pending : null;

        if (data.status === 'PENDING' && attempts < 24) {
          setResult({ kind: 'wompi', tx: data, order });
          pollRef.current = setTimeout(check, 5000);
          return;
        }
        if (data.status === 'APPROVED' && order) {
          setCart([]);
          localStorage.removeItem(STORAGE.pending);
        }
        setResult({ kind: 'wompi', tx: data, order });
      } catch (err) {
        if (cancelled) return;
        if (attempts < 3) {
          pollRef.current = setTimeout(check, 3000);
        } else {
          setResult({ kind: 'wompi', error: err.message, tx: { id: txId }, order: pending });
        }
      }
    };
    check();

    return () => {
      cancelled = true;
      clearTimeout(pollRef.current);
    };
  }, [returnTxId, setCart, setIsOpen, setStep]);

  // El carrito guarda solo id/color/talla/cantidad; nombre, imagen y precio salen del catálogo.
  const cartLines = cart
    .map(i => {
      const product = PRODUCTS.find(p => p.id === i.id);
      // Se descartan productos que ya no existen o que pasaron a "precio a consultar".
      return product && Number.isInteger(product.price)
        ? { ...i, product, name: product.name, unitPrice: product.price }
        : null;
    })
    .filter(Boolean);
  const total = cartLines.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

  const updateQty = (cartId, delta) => {
    setCart(prev => prev
      .map(i => i.cartId === cartId ? { ...i, qty: Math.min(i.qty + delta, MAX_QTY_PER_ITEM) } : i)
      .filter(i => i.qty > 0));
  };
  const removeFromCart = (cartId) => setCart(prev => prev.filter(i => i.cartId !== cartId));

  function close() {
    setIsOpen(false);
    setPayError('');
    if (step === 'result') {
      clearTimeout(pollRef.current);
      setResult(null);
      setStep('cart');
    }
  }

  const goToPayment = () => {
    const errors = validateShipping(shipping);
    setShippingErrors(errors);
    if (Object.keys(errors).length === 0) setStep('payment');
  };

  const handleFinalizeOrder = async () => {
    setPayError('');

    if (paymentMethod === 'pse' || paymentMethod === 'card') {
      setIsPaying(true);
      try {
        const resp = await fetch('/api/wompi-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cart.map(({ id, color, size, qty }) => ({ id, color, size, qty })),
            shipping,
            redirectUrl: window.location.origin + window.location.pathname,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(data.error || 'No se pudo iniciar el pago.');

        localStorage.setItem(STORAGE.pending, JSON.stringify({
          reference: data.reference,
          amountInCents: data.amountInCents,
          total: data.total,
          items: data.items,
          shipping,
          contact: selectedContact,
          paymentMethod,
          createdAt: new Date().toISOString(),
        }));

        window.location.href = data.checkoutUrl;
      } catch (err) {
        setPayError(err.message);
        setIsPaying(false);
      }
      return;
    }

    const items = cartLines.map(({ id, name, color, size, qty, unitPrice }) => ({ id, name, color, size, qty, unitPrice }));
    const message = orderText({
      title: 'NUEVO PEDIDO WEB',
      items,
      total,
      shipping,
      contact: selectedContact,
      extra: [`*Método de Pago:* ${paymentMethod === 'nequi' ? 'Nequi / QR Directo' : 'Contra Entrega'}`],
    }) + '\n\n_Hola, confirmo mi pedido desde la página web para coordinar el pago y el despacho._';

    openWhatsApp(selectedContact.rawPhone, message);
    setCart([]);
    setResult({ kind: 'whatsapp', total });
    setStep('result');
  };

  const sendPaidOrderToWhatsApp = () => {
    const { tx, order } = result;
    const contact = order?.contact || selectedContact;
    const message = order
      ? orderText({
          title: 'PEDIDO PAGADO CON WOMPI',
          items: order.items,
          total: order.total,
          shipping: order.shipping,
          contact,
          extra: [
            `*Estado del pago:* ${tx.status === 'APPROVED' ? 'APROBADO' : tx.status}`,
            `*Referencia:* ${order.reference}`,
            `*ID transacción Wompi:* ${tx.id}`,
          ],
        }) + '\n\n_Hola, ya realicé el pago. Envío mis datos para coordinar el despacho._'
      : `Hola, realicé un pago en la tienda NORTHON23.\nID transacción Wompi: ${tx.id}${tx.reference ? `\nReferencia: ${tx.reference}` : ''}`;
    openWhatsApp(contact.rawPhone, message);
  };

  const setField = (field) => (e) => {
    setShipping(s => ({ ...s, [field]: e.target.value }));
    if (shippingErrors[field]) setShippingErrors(err => ({ ...err, [field]: undefined }));
  };

  if (!isOpen) return null;

  const title = { cart: 'Tu carrito', shipping: 'Datos de entrega', payment: 'Pago seguro', result: 'Estado de tu pedido' }[step];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" onClick={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream text-ink w-full max-w-md h-full flex flex-col"
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-ink/10 shrink-0">
          <h3 className="text-sm font-extrabold uppercase tracking-[0.2em]">{title}</h3>
          <button onClick={close} className="p-1 hover:opacity-60" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        {step !== 'result' && cartLines.length > 0 && (
          <div className="flex items-center justify-center gap-2 py-3 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-ink/10 shrink-0">
            {STEPS.map((s, idx) => {
              const current = STEPS.indexOf(step);
              return (
                <React.Fragment key={s}>
                  <span className={idx <= current ? 'text-ink' : 'text-ink/30'}>{idx + 1}. {STEP_LABEL[s]}</span>
                  {idx < 2 && <ChevronRight className="w-3 h-3 text-ink/30" />}
                </React.Fragment>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* PASO 1: CARRITO */}
          {step === 'cart' && (
            cartLines.length === 0 ? (
              <div className="text-center py-16 space-y-5">
                <p className="text-sm text-ink/60">Tu carrito está vacío.</p>
                <Button onClick={close}>Seguir comprando</Button>
              </div>
            ) : (
              <ul className="divide-y divide-ink/10">
                {cartLines.map((item) => (
                  <li key={item.cartId} className="flex gap-4 py-4 first:pt-0">
                    <div className="w-20 h-26 bg-[#e7e2d7] shrink-0 overflow-hidden">
                      <ProductImage product={item.product} color={item.color} compact />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex justify-between gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wide leading-snug">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.cartId)} className="text-ink/40 hover:text-ink shrink-0" aria-label="Eliminar">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-ink/60 mt-1">{item.color} · Talla {item.size}</p>
                      <div className="flex items-center justify-between mt-auto pt-2">
                        <div className="flex items-center border border-ink/20">
                          <button onClick={() => updateQty(item.cartId, -1)} className="w-8 h-8 flex items-center justify-center" aria-label="Quitar uno">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                          <button onClick={() => updateQty(item.cartId, 1)} disabled={item.qty >= MAX_QTY_PER_ITEM} className="w-8 h-8 flex items-center justify-center disabled:opacity-30" aria-label="Agregar uno">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-sm font-bold">{formatCOP(item.unitPrice * item.qty)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          )}

          {/* PASO 2: DATOS DE ENVÍO */}
          {step === 'shipping' && (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); goToPayment(); }} noValidate>
              <Field label="Nombre completo" error={shippingErrors.fullName}>
                <input className={inputClass(shippingErrors.fullName)} value={shipping.fullName} onChange={setField('fullName')} autoComplete="name" />
              </Field>
              <Field label="Celular" error={shippingErrors.phone}>
                <input className={inputClass(shippingErrors.phone)} value={shipping.phone} onChange={setField('phone')} inputMode="numeric" autoComplete="tel-national" placeholder="3001234567" />
              </Field>
              <Field label="Correo electrónico" optional error={shippingErrors.email}>
                <input className={inputClass(shippingErrors.email)} value={shipping.email} onChange={setField('email')} type="email" autoComplete="email" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Departamento" error={shippingErrors.department}>
                  <select className={inputClass(shippingErrors.department)} value={shipping.department} onChange={setField('department')}>
                    <option value="">Selecciona…</option>
                    {DEPARTAMENTOS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </Field>
                <Field label="Ciudad / Municipio" error={shippingErrors.city}>
                  <input className={inputClass(shippingErrors.city)} value={shipping.city} onChange={setField('city')} autoComplete="address-level2" />
                </Field>
              </div>
              <Field label="Dirección completa" error={shippingErrors.address}>
                <input className={inputClass(shippingErrors.address)} value={shipping.address} onChange={setField('address')} autoComplete="address-line1" placeholder="Calle 10 # 20-30, Barrio" />
              </Field>
              <Field label="Casa, edificio, apto, piso" optional>
                <input className={inputClass(false)} value={shipping.complement} onChange={setField('complement')} autoComplete="address-line2" />
              </Field>
              <button type="submit" className="hidden" />
            </form>
          )}

          {/* PASO 3: MÉTODO DE PAGO */}
          {step === 'payment' && (
            <div className="space-y-5">
              <div className="bg-white p-4 border border-ink/10 text-xs text-ink/70 flex gap-3">
                <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-ink">{shipping.fullName} · {shipping.phone}</p>
                  <p>{shipping.address}{shipping.complement ? `, ${shipping.complement}` : ''}</p>
                  <p>{shipping.city}, {shipping.department}</p>
                </div>
                <button onClick={() => setStep('shipping')} className="self-start underline underline-offset-2 hover:text-ink">Editar</button>
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/60">Forma de pago</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'pse', label: 'PSE / Bancolombia', icon: Landmark },
                  { id: 'card', label: 'Tarjeta crédito / débito', icon: CreditCard },
                  { id: 'nequi', label: 'Nequi / QR directo', icon: QrCode },
                  { id: 'cod', label: 'Contra entrega', icon: Banknote }
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setPaymentMethod(id)}
                    className={`p-4 border flex flex-col items-center gap-2 transition-colors ${
                      paymentMethod === id ? 'border-ink bg-white' : 'border-ink/15 hover:border-ink/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                    <span className="text-[11px] font-bold text-center">{label}</span>
                  </button>
                ))}
              </div>

              <div className="bg-white p-4 border border-ink/10 text-xs space-y-1">
                {(paymentMethod === 'pse' || paymentMethod === 'card') && (
                  <>
                    <p className="font-bold flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-forest" /> Pasarela oficial Wompi</p>
                    <p className="text-ink/70">Te llevaremos al checkout de Wompi Bancolombia con el monto exacto de tu pedido. Al terminar volverás aquí para enviarnos tu pedido por WhatsApp.</p>
                  </>
                )}
                {paymentMethod === 'nequi' && (
                  <>
                    <p className="font-bold">Nequi / Daviplata directo</p>
                    <p className="text-ink/70">Nequi: <span className="font-mono font-bold text-ink">314 268 5226</span></p>
                  </>
                )}
                {paymentMethod === 'cod' && (
                  <>
                    <p className="font-bold">Pago contra entrega</p>
                    <p className="text-ink/70">Pagas en efectivo al recibir la prenda.</p>
                  </>
                )}
              </div>

              {(paymentMethod === 'nequi' || paymentMethod === 'cod') && (
                <Field label="Asesor que te atenderá por WhatsApp">
                  <select
                    className={inputClass(false)}
                    value={selectedContact.rawPhone}
                    onChange={(e) => setSelectedContact(CONTACTS.find(c => c.rawPhone === e.target.value))}
                  >
                    {CONTACTS.map(c => <option key={c.rawPhone} value={c.rawPhone}>{c.name}</option>)}
                  </select>
                </Field>
              )}

              {payError && (
                <p className="text-xs text-red-600 flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" /> {payError}
                </p>
              )}
            </div>
          )}

          {/* PASO 4: RESULTADO */}
          {step === 'result' && result && (
            <ResultView
              result={result}
              onWhatsApp={sendPaidOrderToWhatsApp}
              onRetry={() => { setResult(null); setStep(cartLines.length ? 'payment' : 'cart'); }}
            />
          )}
        </div>

        {/* PIE CON TOTAL Y ACCIONES */}
        {step !== 'result' && cartLines.length > 0 && (
          <div className="border-t border-ink/10 px-6 py-5 space-y-3 bg-white shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Total</span>
              <span className="text-lg font-extrabold">{cop(total)}</span>
            </div>

            {step === 'cart' && (
              <Button onClick={() => setStep('shipping')} className="w-full">
                Continuar con el envío <ArrowRight className="w-4 h-4" />
              </Button>
            )}

            {step === 'shipping' && (
              <>
                <Button onClick={goToPayment} className="w-full">
                  Continuar al pago <ArrowRight className="w-4 h-4" />
                </Button>
                <button onClick={() => setStep('cart')} className="w-full py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50 hover:text-ink">
                  Volver al carrito
                </button>
              </>
            )}

            {step === 'payment' && (
              <>
                <Button onClick={handleFinalizeOrder} disabled={isPaying} className="w-full">
                  {isPaying ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Conectando con Wompi…</>
                  ) : paymentMethod === 'pse' || paymentMethod === 'card' ? (
                    <>Pagar con Wompi <ExternalLink className="w-4 h-4" /></>
                  ) : (
                    <>Confirmar pedido por WhatsApp <Check className="w-4 h-4" /></>
                  )}
                </Button>
                <button onClick={() => setStep('shipping')} className="w-full py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50 hover:text-ink">
                  Volver a datos de envío
                </button>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

function ResultView({ result, onWhatsApp, onRetry }) {
  if (result.kind === 'checking') {
    return (
      <div className="text-center py-16 space-y-3">
        <Loader2 className="w-10 h-10 animate-spin mx-auto" />
        <p className="text-sm text-ink/70">Verificando tu pago con Wompi…</p>
      </div>
    );
  }

  if (result.kind === 'whatsapp') {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="w-14 h-14 rounded-full bg-forest flex items-center justify-center mx-auto">
          <MessageCircle className="w-7 h-7 text-gold" />
        </div>
        <h4 className="text-xl font-extrabold uppercase tracking-wide">¡Pedido enviado!</h4>
        <p className="text-sm text-ink/70">
          Abrimos WhatsApp con el resumen de tu pedido ({cop(result.total)}). Envía el mensaje para que un asesor coordine el pago y el despacho.
        </p>
      </div>
    );
  }

  const { tx, order, error } = result;
  const status = error ? 'UNKNOWN' : tx.status;

  const views = {
    APPROVED: {
      icon: <Check className="w-7 h-7 text-white" />, ring: 'bg-emerald-600',
      title: '¡Compra Aprobada con Éxito!',
      text: 'Tu pago fue confirmado por Wompi. Envíanos tu pedido por WhatsApp para coordinar el despacho.',
    },
    PENDING: {
      icon: <Clock className="w-7 h-7 text-white" />, ring: 'bg-amber-500',
      title: 'Pago en proceso',
      text: 'Tu banco aún está procesando el pago. Esta pantalla se actualizará sola; también puedes escribirnos con el ID de transacción.',
    },
    DECLINED: {
      icon: <X className="w-7 h-7 text-white" />, ring: 'bg-red-600',
      title: 'Pago rechazado',
      text: 'Tu banco o entidad rechazó la transacción. No se realizó ningún cobro. Puedes intentarlo de nuevo o elegir otro método.',
    },
    VOIDED: {
      icon: <X className="w-7 h-7 text-white" />, ring: 'bg-red-600',
      title: 'Pago anulado',
      text: 'La transacción fue anulada. Puedes intentarlo de nuevo o elegir otro método.',
    },
    ERROR: {
      icon: <AlertTriangle className="w-7 h-7 text-white" />, ring: 'bg-red-600',
      title: 'Error en el pago',
      text: 'Ocurrió un error procesando la transacción. No se realizó ningún cobro.',
    },
    UNKNOWN: {
      icon: <AlertTriangle className="w-7 h-7 text-white" />, ring: 'bg-amber-500',
      title: 'No pudimos verificar el pago',
      text: `${error || ''} Escríbenos por WhatsApp con el ID de transacción y lo revisamos.`,
    },
  };
  const v = views[status] || views.UNKNOWN;
  const failed = ['DECLINED', 'VOIDED', 'ERROR'].includes(status);

  return (
    <div className="text-center py-8 space-y-4">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${v.ring}`}>{v.icon}</div>
      <h4 className="text-xl font-extrabold uppercase tracking-wide">{v.title}</h4>
      <p className="text-sm text-ink/70">{v.text}</p>
      {tx.statusMessage && failed && <p className="text-xs text-ink/50">Motivo: {tx.statusMessage}</p>}

      <div className="bg-white border border-ink/10 p-4 text-left text-xs text-ink/60 space-y-1">
        {order && <p>Referencia: <span className="text-ink font-mono">{order.reference}</span></p>}
        <p>ID transacción: <span className="text-ink font-mono">{tx.id}</span></p>
        {typeof tx.amountInCents === 'number' && <p>Monto: <span className="text-ink">{cop(tx.amountInCents / 100)}</span></p>}
        {status === 'PENDING' && <p className="flex items-center gap-1 text-amber-600"><Loader2 className="w-3 h-3 animate-spin" /> Consultando de nuevo…</p>}
      </div>

      {(status === 'APPROVED' || status === 'PENDING' || status === 'UNKNOWN') && (
        <button
          onClick={onWhatsApp}
          className="w-full py-3.5 bg-[#25D366] hover:bg-[#1ebe5a] text-white text-[11px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          {status === 'APPROVED' ? 'Enviar pedido y datos de envío' : 'Escribir a un asesor'}
        </button>
      )}
      {failed && <Button onClick={onRetry} className="w-full">Intentar de nuevo</Button>}
    </div>
  );
}
