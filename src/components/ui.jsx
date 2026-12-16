import { COLOR_HEX } from '../data/products.js';

export const CONTACTS = [
  { name: 'NORTHON23 - Línea Principal', phone: '+57 314 268 5226', rawPhone: '573142685226' },
  { name: 'Esteban Jaime López', phone: '+57 313 770 7853', rawPhone: '573137707853' },
  { name: 'Mireya López Castro', phone: '+57 311 202 7599', rawPhone: '573112027599' }
];

export const formatCOP = (n) => `$${n.toLocaleString('es-CO')}`;

export const openWhatsApp = (phone, text) => {
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
};

export const scrollToId = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export const NorthonLogo = ({ className = 'w-12 h-12' }) => (
  <img
    src="/logo-northon.jpg"
    alt="NORTHON23"
    className={`${className} rounded-full object-cover border border-gold/60`}
  />
);

// Foto del producto o, si aún no hay foto propia, una tarjeta NORTHON23 teñida con el color elegido.
export function ProductImage({ product, color, className = '', eager = false, compact = false }) {
  if (product.image) {
    return (
      <img
        src={product.image}
        alt={product.name}
        loading={eager ? 'eager' : 'lazy'}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }
  const fill = COLOR_HEX[color] || COLOR_HEX[product.colors[0]] || '#1f4a3a';
  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`} style={{ background: fill }} role="img" aria-label={`${product.name} en ${color}`}>
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
        <NorthonLogo className={compact ? 'w-8 h-8' : 'w-16 h-16 shadow-lg'} />
        {!compact && (
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white drop-shadow">NORTHON<span className="text-gold">23</span></span>
        )}
      </div>
      {!compact && (
        <div className="absolute inset-x-0 bottom-0 bg-forest/85 px-3 py-2 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80">Foto próximamente · {color}</p>
        </div>
      )}
    </div>
  );
}

export function Swatch({ color, selected, onClick, size = 'w-4 h-4' }) {
  const fill = COLOR_HEX[color] || '#9ca3af';
  return (
    <button
      type="button"
      title={color}
      aria-label={`Color ${color}`}
      aria-pressed={selected}
      onClick={onClick}
      className={`${size} rounded-full shrink-0 transition-all ${
        selected ? 'ring-2 ring-offset-2 ring-ink ring-offset-cream' : 'ring-1 ring-black/15 hover:ring-black/40'
      }`}
      style={{ background: fill }}
    />
  );
}

// Botón recto estilo editorial. variant: solid | light | outline | gold
export function Button({ variant = 'solid', className = '', children, ...props }) {
  const styles = {
    solid: 'bg-ink text-white hover:bg-black',
    light: 'bg-white text-ink hover:bg-cream',
    outline: 'border border-white/70 text-white hover:bg-white hover:text-ink',
    gold: 'bg-gold text-forest hover:bg-gold-dark',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export const Eyebrow = ({ children, className = '' }) => (
  <p className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${className}`}>{children}</p>
);
