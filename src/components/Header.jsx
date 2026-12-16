import { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import { NorthonLogo, scrollToId } from './ui.jsx';

const ANNOUNCEMENTS = [
  'Envíos a toda Colombia',
  'Paga seguro con PSE, tarjetas, Nequi o contra entrega',
  'Bordamos el logo de tu empresa',
  'Asesoría personalizada por WhatsApp',
];

export function AnnouncementBar() {
  // Se duplica la lista para que la animación sea continua.
  const items = [...ANNOUNCEMENTS, ...ANNOUNCEMENTS];
  return (
    <div className="fixed top-0 inset-x-0 z-40 bg-gold text-forest overflow-hidden h-8 flex items-center">
      <div className="flex w-max animate-marquee">
        {items.map((text, i) => (
          <span key={i} className="px-10 text-[11px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">
            {text} <span className="ml-10 opacity-50">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const NAV = [
  { label: 'Polares', category: 'polares' },
  { label: 'Chaquetas', category: 'chaquetas' },
  { label: 'Uniformes', category: 'uniformes' },
  { label: 'Conjuntos', category: 'conjuntos' },
  { label: 'Accesorios', category: 'accesorios' },
];

export function Header({ cartCount, onOpenCart, onSelectCategory, searchTerm, onSearch }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const goCategory = (category) => {
    setMenuOpen(false);
    onSelectCategory(category);
    scrollToId('catalogo');
  };

  const solid = scrolled || menuOpen || searchOpen;

  return (
    <header
      className={`fixed top-8 inset-x-0 z-40 transition-colors duration-300 ${
        solid ? 'bg-forest/95 backdrop-blur-md border-b border-white/10' : 'bg-gradient-to-b from-black/50 to-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 md:h-20 grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center gap-3">
          <button className="xl:hidden text-white p-1" onClick={() => setMenuOpen((o) => !o)} aria-label="Menú">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <nav className="hidden xl:flex items-center gap-6">
            {NAV.map((item) => (
              <button
                key={item.category}
                onClick={() => goCategory(item.category)}
                className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/90 hover:text-gold transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-2.5">
          <NorthonLogo className="w-9 h-9 md:w-11 md:h-11" />
          <span className="text-lg md:text-2xl font-black tracking-[0.2em] text-white">NORTHON<span className="text-gold">23</span></span>
        </a>

        <div className="flex items-center justify-end gap-1 md:gap-4">
          <button
            onClick={() => scrollToId('personalizacion')}
            className="hidden xl:block text-[12px] font-semibold uppercase tracking-[0.18em] text-gold hover:text-white transition-colors mr-2"
          >
            Personalizados
          </button>
          <button onClick={() => setSearchOpen((o) => !o)} className="p-2 text-white hover:text-gold" aria-label="Buscar">
            <Search className="w-5 h-5" />
          </button>
          <button onClick={onOpenCart} className="relative p-2 text-white hover:text-gold" aria-label="Abrir carrito">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-gold text-forest font-bold text-[10px] rounded-full w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-white/10 bg-forest">
          <form
            className="max-w-3xl mx-auto px-4 py-5 flex items-center gap-3"
            onSubmit={(e) => { e.preventDefault(); setSearchOpen(false); onSelectCategory('todos'); scrollToId('catalogo'); }}
          >
            <Search className="w-5 h-5 text-white/60" />
            <input
              ref={searchRef}
              value={searchTerm}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="¿Qué estás buscando? Polar, Gore-Tex, antifluido…"
              className="flex-1 bg-transparent text-white text-lg placeholder:text-white/40 focus:outline-none"
            />
            <button type="submit" className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Buscar</button>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav className="xl:hidden border-t border-white/10 bg-forest h-[calc(100vh-6rem)] overflow-y-auto">
          {NAV.map((item) => (
            <button
              key={item.category}
              onClick={() => goCategory(item.category)}
              className="w-full text-left px-6 py-5 border-b border-white/10 text-lg font-extrabold uppercase tracking-wider text-white"
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => { setMenuOpen(false); scrollToId('personalizacion'); }}
            className="w-full text-left px-6 py-5 border-b border-white/10 text-lg font-extrabold uppercase tracking-wider text-gold"
          >
            Personalizados
          </button>
          <button
            onClick={() => { setMenuOpen(false); scrollToId('contacto'); }}
            className="w-full text-left px-6 py-5 text-lg font-extrabold uppercase tracking-wider text-white"
          >
            Contacto
          </button>
        </nav>
      )}
    </header>
  );
}
