import { useState } from 'react';
import { Swatch, ProductImage, formatCOP } from './ui.jsx';

// Tarjeta limpia sobre fondo claro: imagen 3:4, puntos de color y tallas rápidas al pasar el mouse.
export default function ProductCard({ product, onAdd, onQuickView }) {
  const [color, setColor] = useState(product.colors[0]);
  const singleSize = product.sizes.length === 1;
  const hasPrice = Number.isInteger(product.price);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e7e2d7]">
        <button
          type="button"
          onClick={() => onQuickView(product, color)}
          className="block w-full h-full"
          aria-label={`Ver ${product.name}`}
        >
          <ProductImage product={product} color={color} className="transition-transform duration-700 group-hover:scale-105" />
        </button>

        {product.badge && (
          <span className="absolute top-3 left-3 bg-forest text-gold text-[10px] font-bold uppercase tracking-widest px-2.5 py-1">
            {product.badge}
          </span>
        )}

        {/* Añadir rápido: visible al pasar el mouse en escritorio (solo productos con precio) */}
        {hasPrice && <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-white/95 backdrop-blur-sm p-3 hidden md:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/60 mb-2 text-center">
            {singleSize ? 'Talla única' : 'Añadir rápido · elige talla'}
          </p>
          <div className="flex justify-center gap-1.5">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onAdd(product, color, size)}
                className="min-w-10 h-9 px-2 border border-ink/20 text-xs font-bold text-ink hover:bg-ink hover:text-white transition-colors"
              >
                {singleSize ? 'AÑADIR' : size}
              </button>
            ))}
          </div>
        </div>}
      </div>

      <div className="pt-4 space-y-2">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-ink leading-snug">
          <button type="button" onClick={() => onQuickView(product, color)} className="text-left hover:underline underline-offset-4">
            {product.name}
          </button>
        </h3>
        {hasPrice ? (
          <p className="text-sm text-ink">{formatCOP(product.price)} <span className="text-ink/50 text-xs">COP</span></p>
        ) : (
          <p className="text-sm text-ink/60 italic">Precio a consultar</p>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {product.colors.map((c) => (
            <Swatch key={c} color={c} selected={c === color} onClick={() => setColor(c)} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => onQuickView(product, color)}
          className="md:hidden mt-2 w-full py-2.5 border border-ink text-[11px] font-bold uppercase tracking-[0.2em] text-ink"
        >
          {hasPrice ? 'Elegir talla' : 'Cotizar'}
        </button>
      </div>
    </article>
  );
}
