import { useRef, useState } from 'react';
import {
  ArrowRight, ChevronLeft, ChevronRight, Search, Truck, ShieldCheck, Sparkles,
  MessageCircle, Check, Headset, MapPin
} from 'lucide-react';
import ProductCard from './ProductCard.jsx';
import { Button, Eyebrow, NorthonLogo, CONTACTS, openWhatsApp, scrollToId } from './ui.jsx';
import { PRODUCTS, CATEGORIES } from '../data/products.js';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=2000';
const EDITORIAL_IMAGE = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1600';

const productImage = (id) => PRODUCTS.find((p) => p.id === id)?.image;

/* ---------- HERO (pantalla completa, texto a la izquierda) ---------- */
export function Hero() {
  return (
    <section className="relative h-[92vh] min-h-[560px] w-full overflow-hidden bg-forest">
      <img src={HERO_IMAGE} alt="Montañistas con chaquetas técnicas" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest/90 via-forest/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" />

      <div className="relative h-full max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col justify-end pb-20 md:pb-28">
        <div className="max-w-2xl space-y-6 animate-fade-up">
          <Eyebrow className="text-gold">Colección Frío 2026</Eyebrow>
          <h1 className="text-white font-black uppercase leading-[0.9] tracking-tight text-5xl sm:text-6xl md:text-8xl">
            Prepárate <br /> para el frío
          </h1>
          <p className="font-serif italic text-2xl md:text-3xl text-white/90">
            Chaquetas y prendas que marcan la diferencia.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="light" onClick={() => scrollToId('catalogo')}>
              Ver colección <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => scrollToId('personalizacion')}>
              Personalizar con mi logo
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- NOVEDADES (carrusel horizontal con flechas) ---------- */
export function NewArrivals({ onAdd, onQuickView }) {
  const trackRef = useRef(null);
  const scroll = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  const featured = [...PRODUCTS].sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));

  return (
    <section className="bg-cream text-ink py-16 md:py-24">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex items-end justify-between mb-8 md:mb-10">
          <div>
            <Eyebrow className="text-ink/50 mb-2">Lo más pedido</Eyebrow>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Novedades</h2>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => scrollToId('catalogo')} className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.2em] underline underline-offset-8 decoration-1 hover:text-gold-dark">
              Ver todo
            </button>
            <div className="flex gap-2">
              <button onClick={() => scroll(-1)} className="w-10 h-10 border border-ink/20 hover:border-ink flex items-center justify-center" aria-label="Anterior">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => scroll(1)} className="w-10 h-10 border border-ink/20 hover:border-ink flex items-center justify-center" aria-label="Siguiente">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div ref={trackRef} className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {featured.map((product) => (
            <div key={product.id} className="snap-start shrink-0 w-[72%] sm:w-[42%] lg:w-[calc(25%-18px)]">
              <ProductCard product={product} onAdd={onAdd} onQuickView={onQuickView} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- MOSAICO DE CATEGORÍAS (fondo verde, titulares grandes) ---------- */
const TILES = [
  { category: 'polares', title: 'Polares', subtitle: 'Abrigo diario', image: productImage('polar-hombre'), span: 'md:col-span-2 md:row-span-2' },
  { category: 'chaquetas', title: 'Chaquetas técnicas', subtitle: 'Softshell & Gore-Tex', image: productImage('chaqueta-goretex') },
  { category: 'uniformes', title: 'Uniformes antifluidos', subtitle: 'Salud & veterinaria', image: productImage('antifluido-aqua') },
  { category: 'conjuntos', title: 'Conjuntos', subtitle: 'Paño suplex', image: productImage('conjunto-suplex') },
  { category: 'accesorios', title: 'Pashminas & chales', subtitle: 'Accesorios térmicos', image: productImage('pashmina-chales') },
];

export function CategoryTiles({ onSelectCategory }) {
  const go = (category) => {
    onSelectCategory(category);
    scrollToId('catalogo');
  };
  return (
    <section className="bg-forest p-1.5 md:p-2">
      <div className="grid grid-cols-1 md:grid-cols-4 md:auto-rows-[340px] gap-1.5 md:gap-2">
        {TILES.map((tile) => (
          <button
            key={tile.category}
            onClick={() => go(tile.category)}
            className={`group relative overflow-hidden h-[420px] md:h-auto text-left ${tile.span || ''}`}
          >
            <img src={tile.image} alt={tile.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 space-y-3">
              <p className="font-serif italic text-xl text-gold">{tile.subtitle}</p>
              <h3 className={`font-black uppercase leading-[0.95] tracking-tight text-white ${tile.span ? 'text-5xl md:text-7xl' : 'text-3xl md:text-4xl'}`}>
                {tile.title}
              </h3>
              <span className="inline-flex items-center gap-2 bg-white text-ink px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] group-hover:bg-gold transition-colors">
                Comprar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- CATÁLOGO COMPLETO (fondo claro, filtros tipo chip) ---------- */
export function Catalog({ selectedCategory, onSelectCategory, searchTerm, onSearch, onAdd, onQuickView }) {
  const products = PRODUCTS.filter((p) => {
    const matchesCategory = selectedCategory === 'todos' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="catalogo" className="bg-cream text-ink py-16 md:py-24 scroll-mt-24 border-t border-ink/10">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <Eyebrow className="text-ink/50 mb-2">Tienda</Eyebrow>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Colección NORTHON23</h2>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/50" />
            <input
              type="text"
              placeholder="Buscar prenda…"
              value={searchTerm}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full pl-7 pr-2 py-2.5 bg-transparent border-b border-ink/30 text-sm focus:outline-none focus:border-ink"
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-10 -mx-4 px-4 md:mx-0 md:px-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
                selectedCategory === cat.id ? 'bg-ink text-white border-ink' : 'border-ink/20 hover:border-ink'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-ink/50 mb-6">{products.length} {products.length === 1 ? 'producto' : 'productos'}</p>

        {products.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p className="text-ink/60">No encontramos prendas con esa búsqueda.</p>
            <Button variant="solid" onClick={() => { onSearch(''); onSelectCategory('todos'); }}>Ver todo el catálogo</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={onAdd} onQuickView={onQuickView} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- BLOQUE EDITORIAL: HECHO EN COLOMBIA ---------- */
export function Editorial() {
  const points = [
    'Diseño y confección propia',
    'Telas técnicas: polar, Softshell, Gore-Tex y antifluido',
    'Bordado de nombres y logos corporativos',
    'Ventas al por mayor para empresas y equipos',
  ];
  return (
    <section className="grid md:grid-cols-2 bg-forest">
      <div className="relative min-h-[420px] md:min-h-[640px] overflow-hidden">
        <img src={EDITORIAL_IMAGE} alt="Montañas al amanecer" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-8 md:p-14">
          <Eyebrow className="text-gold mb-3">Nuestra historia</Eyebrow>
          <h2 className="text-white font-black uppercase leading-[0.9] tracking-tight text-5xl md:text-7xl">
            Hecho en <br /> Colombia
          </h2>
        </div>
      </div>
      <div className="flex items-center px-8 py-16 md:px-16 lg:px-24">
        <div className="max-w-md space-y-8">
          <NorthonLogo className="w-14 h-14" />
          <p className="font-serif italic text-3xl md:text-4xl text-white leading-snug">
            Indumentaria de aventura pensada para el clima, el trabajo y la vida diaria.
          </p>
          <p className="text-sm text-white/60 leading-relaxed">
            En NORTHON23 diseñamos prendas técnicas que abrigan, protegen y duran. Del páramo a la clínica, cada pieza está hecha para acompañarte.
          </p>
          <ul className="space-y-3">
            {points.map((p) => (
              <li key={p} className="flex gap-3 text-sm text-white/85">
                <Check className="w-4 h-4 text-gold mt-0.5 shrink-0" /> {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- PERSONALIZACIÓN ---------- */
export function Customization() {
  const [contact, setContact] = useState(CONTACTS[0]);
  const [form, setForm] = useState({ garment: 'Polar Personalizada con Bordado', customType: 'Bordado de logo', text: '', quantity: 1, notes: '' });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    openWhatsApp(contact.rawPhone, [
      '*SOLICITUD DE PERSONALIZACIÓN - NORTHON23*',
      '----------------------------------',
      `*Atendido por:* ${contact.name}`,
      `*Prenda:* ${form.garment}`,
      `*Tipo:* ${form.customType}`,
      `*Texto/Nombre a Bordar:* ${form.text || 'N/A'}`,
      `*Cantidad:* ${form.quantity} unidad(es)`,
      `*Detalles Adicionales:* ${form.notes || 'Sin observaciones'}`,
      '',
      '_Hola, quisiera cotizar este pedido personalizado para mi empresa/equipo._',
    ].join('\n'));
  };

  const field = 'w-full bg-transparent border-b border-ink/25 py-2.5 text-sm focus:outline-none focus:border-ink';
  const label = 'block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/60';

  return (
    <section id="personalizacion" className="bg-cream text-ink py-20 md:py-28 scroll-mt-24">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-14 items-center">
        <div className="space-y-6">
          <Eyebrow className="text-gold-dark">Servicio exclusivo</Eyebrow>
          <h2 className="text-4xl md:text-6xl font-black uppercase leading-[0.95] tracking-tight">
            Tu logo, <br /> tu nombre, <br /> <span className="font-serif italic font-semibold normal-case text-gold-dark">tu prenda.</span>
          </h2>
          <p className="text-ink/70 leading-relaxed max-w-md">
            Bordamos el logotipo de tu empresa, clínica o veterinaria, o tu nombre personal, en polares, chaquetas y uniformes antifluidos. Pedidos para equipos y empresas.
          </p>
        </div>

        <form onSubmit={submit} className="bg-white p-8 md:p-10 space-y-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)]">
          <div>
            <h3 className="text-lg font-extrabold uppercase tracking-wide">Cotizar personalizado</h3>
            <p className="text-xs text-ink/50 mt-1">Te respondemos por WhatsApp.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className={label}>Prenda</label>
              <select value={form.garment} onChange={set('garment')} className={field}>
                {PRODUCTS.filter((p) => p.category !== 'accesorios').map((p) => <option key={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Tipo</label>
              <select value={form.customType} onChange={set('customType')} className={field}>
                <option>Bordado de logo</option>
                <option>Bordado de nombre</option>
                <option>Logo + nombre</option>
              </select>
            </div>
          </div>
          <div>
            <label className={label}>Texto o nombre a bordar</label>
            <input value={form.text} onChange={set('text')} placeholder="Ej: Dra. María Pérez / Clínica Vet" className={field} />
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className={label}>Cantidad</label>
              <input type="number" min="1" value={form.quantity} onChange={set('quantity')} className={field} />
            </div>
            <div>
              <label className={label}>Asesor</label>
              <select value={contact.rawPhone} onChange={(e) => setContact(CONTACTS.find((c) => c.rawPhone === e.target.value))} className={field}>
                {CONTACTS.map((c) => <option key={c.rawPhone} value={c.rawPhone}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={label}>Detalles adicionales</label>
            <input value={form.notes} onChange={set('notes')} placeholder="Colores, ubicación del bordado, fecha…" className={field} />
          </div>
          <Button type="submit" className="w-full">
            <MessageCircle className="w-4 h-4" /> Solicitar cotización
          </Button>
        </form>
      </div>
    </section>
  );
}

/* ---------- BANDA DE CONFIANZA ---------- */
export function TrustBand() {
  const items = [
    { icon: Truck, title: 'Envíos nacionales', text: 'Despachamos a toda Colombia.' },
    { icon: ShieldCheck, title: 'Pago seguro', text: 'PSE y tarjetas con Wompi, Nequi o contra entrega.' },
    { icon: Sparkles, title: 'Personalización', text: 'Bordado de logos y nombres.' },
    { icon: Headset, title: 'Asesoría directa', text: 'Te atendemos por WhatsApp.' },
  ];
  return (
    <section className="bg-forest-2 border-y border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="text-center space-y-2">
            <Icon className="w-7 h-7 text-gold mx-auto" strokeWidth={1.5} />
            <h4 className="text-[12px] font-bold uppercase tracking-[0.2em] text-white">{title}</h4>
            <p className="text-xs text-white/60">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */
export function Footer({ onSelectCategory }) {
  const payments = ['PSE', 'Visa', 'Mastercard', 'Bancolombia', 'Nequi', 'Contra entrega'];
  const go = (category) => { onSelectCategory(category); scrollToId('catalogo'); };
  return (
    <footer id="contacto" className="bg-forest text-white/70">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-16 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <NorthonLogo className="w-11 h-11" />
              <span className="text-xl font-black tracking-[0.2em] text-white">NORTHON<span className="text-gold">23</span></span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">Indumentaria de aventura y ropa técnica outdoor hecha en Colombia.</p>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-5">Tienda</h4>
            <ul className="space-y-3 text-sm">
              {CATEGORIES.filter((c) => c.id !== 'todos').map((c) => (
                <li key={c.id}><button onClick={() => go(c.id)} className="hover:text-gold">{c.label}</button></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-5">Ayuda</h4>
            <ul className="space-y-3 text-sm">
              <li><button onClick={() => scrollToId('personalizacion')} className="hover:text-gold">Pedidos personalizados</button></li>
              <li><button onClick={() => openWhatsApp(CONTACTS[0].rawPhone, 'Hola NORTHON23, quiero información sobre ventas al por mayor.')} className="hover:text-gold">Ventas al por mayor</button></li>
              <li><button onClick={() => openWhatsApp(CONTACTS[0].rawPhone, 'Hola NORTHON23, tengo una pregunta sobre mi pedido.')} className="hover:text-gold">Estado de mi pedido</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-5">Atención directa</h4>
            <ul className="space-y-3 text-sm">
              {CONTACTS.map((c) => (
                <li key={c.rawPhone}>
                  <a href={`https://wa.me/${c.rawPhone}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold block">
                    <span className="block text-white/90">{c.name}</span>
                    <span className="text-xs">{c.phone}</span>
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-2 text-xs pt-1"><MapPin className="w-3.5 h-3.5 text-gold" /> Colombia</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-xs">© {new Date().getFullYear()} NORTHON23. Todos los derechos reservados.</p>
          <div className="flex flex-wrap justify-center gap-2">
            {payments.map((p) => (
              <span key={p} className="px-2.5 py-1 bg-white text-ink text-[10px] font-bold uppercase tracking-wider">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------- BOTÓN FLOTANTE DE WHATSAPP ---------- */
export function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${CONTACTS[0].rawPhone}?text=${encodeURIComponent('Hola NORTHON23, quiero información sobre sus productos.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
    >
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.23-4.25 9.47-9.47 9.47zm8.06-17.53A11.33 11.33 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2.01.52 3.97 1.52 5.69L.55 23.6l6.03-1.58a11.37 11.37 0 0 0 5.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05z" />
      </svg>
    </a>
  );
}
