import { useCallback, useEffect, useState } from 'react';
import { AnnouncementBar, Header } from './components/Header.jsx';
import {
  Hero, NewArrivals, CategoryTiles, Catalog, Editorial, Customization, TrustBand, Footer, WhatsAppFloat
} from './components/Sections.jsx';
import QuickView from './components/QuickView.jsx';
import CartDrawer, { STORAGE, readStorage } from './components/CartDrawer.jsx';
import { PRODUCTS, MAX_QTY_PER_ITEM } from './data/products.js';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  // Solo se conservan productos que siguen existiendo y tienen precio publicado.
  const [cart, setCart] = useState(() => readStorage(STORAGE.cart, []).filter(i =>
    Number.isInteger(PRODUCTS.find(p => p.id === i.id)?.price)
  ));
  const [isCartOpen, setIsCartOpen] = useState(false);
  // cart -> shipping -> payment -> result
  const [checkoutStep, setCheckoutStep] = useState('cart');
  const [quickView, setQuickView] = useState(null); // { product, color }

  useEffect(() => {
    localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, color, size, qty = 1) => {
    if (!Number.isInteger(product.price)) return; // "Precio a consultar": se cotiza por WhatsApp
    const cartId = `${product.id}|${color}|${size}`;
    setCart(prev => {
      const existing = prev.find(i => i.cartId === cartId);
      if (existing) {
        return prev.map(i => i.cartId === cartId ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY_PER_ITEM) } : i);
      }
      return [...prev, { cartId, id: product.id, color, size, qty: Math.min(qty, MAX_QTY_PER_ITEM) }];
    });
    setQuickView(null);
    setCheckoutStep('cart');
    setIsCartOpen(true);
  };

  const openQuickView = (product, color) => setQuickView({ product, color });
  const closeQuickView = useCallback(() => setQuickView(null), []);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="min-h-screen bg-forest text-white font-sans selection:bg-gold selection:text-forest">
      <AnnouncementBar />
      <Header
        cartCount={cartCount}
        onOpenCart={() => { if (checkoutStep !== 'result') setCheckoutStep('cart'); setIsCartOpen(true); }}
        onSelectCategory={setSelectedCategory}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
      />

      <main>
        <Hero />
        <NewArrivals onAdd={addToCart} onQuickView={openQuickView} />
        <CategoryTiles onSelectCategory={setSelectedCategory} />
        <Catalog
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          onAdd={addToCart}
          onQuickView={openQuickView}
        />
        <Editorial />
        <Customization />
        <TrustBand />
      </main>

      <Footer onSelectCategory={setSelectedCategory} />
      <WhatsAppFloat />

      {quickView && (
        <QuickView
          key={quickView.product.id}
          product={quickView.product}
          initialColor={quickView.color}
          onClose={closeQuickView}
          onAdd={addToCart}
        />
      )}

      <CartDrawer
        cart={cart}
        setCart={setCart}
        isOpen={isCartOpen}
        setIsOpen={setIsCartOpen}
        step={checkoutStep}
        setStep={setCheckoutStep}
      />
    </div>
  );
}
