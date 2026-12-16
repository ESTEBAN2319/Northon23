import { useEffect, useState } from 'react';
import { X, Minus, Plus, MessageCircle, Truck, ShieldCheck, Sparkles, Check } from 'lucide-react';
import { Swatch, Button, ProductImage, formatCOP, openWhatsApp, CONTACTS } from './ui.jsx';
import { MAX_QTY_PER_ITEM } from '../data/products.js';

// Ficha rápida del producto: color, talla y cantidad antes de añadir al carrito.
export default function QuickView({ product, initialColor, onClose, onAdd }) {
  const [color, setColor] = useState(initialColor || product.colors[0]);
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const hasPrice = Number.isInteger(product.price);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const add = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    onAdd(product, color, size, qty);
  };

  const ask = () => {
    openWhatsApp(
      CONTACTS[0].rawPhone,
      `Hola NORTHON23, quiero información sobre: ${product.name} (color ${color}${size ? `, talla ${size}` : ''}).`
    );
  };

  // Productos sin precio publicado: se cotizan por WhatsApp con la selección del cliente.
  const quote = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    openWhatsApp(
      CONTACTS[0].rawPhone,
      [
        '*COTIZACIÓN - NORTHON23*',
        `*Producto:* ${product.name}`,
        `*Color:* ${color}`,
        `*Talla:* ${size}`,
        `*Cantidad:* ${qty}`,
        '',
        '_Hola, quisiera conocer el precio y la disponibilidad de este producto._',
      ].join('\n')
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center md:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-cream text-ink w-full max-w-5xl max-h-[92vh] overflow-y-auto grid md:grid-cols-2"
      >
        <button onClick={onClose} className="absolute top-3 right-3 z-10 p-2 bg-white/90 hover:bg-white" aria-label="Cerrar">
          <X className="w-5 h-5" />
        </button>

        <div className="bg-[#e7e2d7] aspect-[3/4] md:aspect-auto md:min-h-[560px]">
          <ProductImage product={product} color={color} eager />
        </div>

        <div className="p-6 md:p-10 flex flex-col gap-6">
          <div>
            {product.badge && (
              <span className="inline-block bg-forest text-gold text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 mb-3">
                {product.badge}
              </span>
            )}
            <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-tight leading-tight">{product.name}</h2>
            {hasPrice ? (
              <p className="text-xl mt-2">{formatCOP(product.price)} <span className="text-sm text-ink/50">COP</span></p>
            ) : (
              <p className="text-base mt-2 text-ink/60 italic">Precio a consultar · te cotizamos por WhatsApp</p>
            )}
          </div>

          <p className="text-sm text-ink/70 leading-relaxed">{product.description}</p>

          {product.features?.length > 0 && (
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-2">
              {product.features.map((f) => (
                <li key={f} className="flex gap-2 text-xs text-ink/80">
                  <Check className="w-3.5 h-3.5 mt-0.5 text-gold-dark shrink-0" /> {f}
                </li>
              ))}
            </ul>
          )}

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] mb-3">
              Color: <span className="font-normal normal-case tracking-normal text-ink/70">{color}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <Swatch key={c} color={c} selected={c === color} onClick={() => setColor(c)} size="w-7 h-7" />
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] mb-3">Talla</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setSize(s); setSizeError(false); }}
                  className={`min-w-12 h-11 px-3 border text-sm font-bold transition-colors ${
                    size === s ? 'bg-ink text-white border-ink' : 'border-ink/25 hover:border-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {sizeError && <p className="text-xs text-red-600 mt-2">Selecciona una talla.</p>}
          </div>

          <div className="flex gap-3">
            <div className="flex items-center border border-ink/25">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-12 flex items-center justify-center" aria-label="Quitar uno">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(MAX_QTY_PER_ITEM, q + 1))} className="w-11 h-12 flex items-center justify-center" aria-label="Agregar uno">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {hasPrice ? (
              <Button onClick={add} className="flex-1">Añadir al carrito</Button>
            ) : (
              <Button onClick={quote} className="flex-1"><MessageCircle className="w-4 h-4" /> Cotizar por WhatsApp</Button>
            )}
          </div>

          {hasPrice && <button onClick={ask} className="inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70 hover:text-ink">
            <MessageCircle className="w-4 h-4" /> Preguntar por WhatsApp
          </button>}

          <ul className="border-t border-ink/10 pt-5 space-y-3 text-sm text-ink/70">
            <li className="flex gap-3"><Truck className="w-4 h-4 mt-0.5 shrink-0" /> Envíos a toda Colombia.</li>
            <li className="flex gap-3"><ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" /> Pago seguro: PSE y tarjetas con Wompi, Nequi o contra entrega.</li>
            <li className="flex gap-3"><Sparkles className="w-4 h-4 mt-0.5 shrink-0" /> Puedes bordar tu nombre o el logo de tu empresa.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
