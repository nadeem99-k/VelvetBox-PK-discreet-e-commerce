import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import productsData from './data/products.json';
import { Product } from './types';
import { StoreProvider, useStore } from './context/StoreContext';
import { ActivePage, Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { QuickViewModal } from './components/QuickViewModal';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { TrackOrderPage } from './components/TrackOrderPage';
import { AdminOrdersPage } from './components/AdminOrdersPage';
import { DiscreetInfoStrip } from './components/DiscreetInfoStrip';
import { Footer } from './components/Footer';
import { AgeGateModal } from './components/AgeGateModal';
import { ProductCard } from './components/ProductCard';
import { MobileBottomNav } from './components/MobileBottomNav';
import { buildWhatsAppOrderUrl } from './data/pakistan';

const ALL_PRODUCTS = productsData as Product[];

const StoreShell: React.FC = () => {
  const { toasts, wishlist } = useStore();
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeSlug, setActiveSlug] = useState<string>('');
  const [trackQuery, setTrackQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('/product/')) {
        setActiveSlug(hash.replace('/product/', ''));
        setActivePage('product');
      } else if (hash === '/checkout') {
        setActivePage('checkout');
      } else if (hash.startsWith('/track')) {
        setActivePage('track');
      } else if (hash === '/admin') {
        setActivePage('admin');
      } else if (hash === '/wishlist') {
        setActivePage('wishlist');
      } else {
        setActivePage('home');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigate = (page: ActivePage, slug?: string) => {
    setActivePage(page);
    if (page === 'product' && slug) {
      setActiveSlug(slug);
      window.location.hash = `#/product/${slug}`;
    } else if (page === 'home') {
      window.location.hash = '#/';
    } else {
      window.location.hash = `#/${page}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToCatalog = () => {
    if (activePage !== 'home') {
      navigate('home');
      setTimeout(() => {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeProduct = useMemo(
    () => ALL_PRODUCTS.find((p) => p.slug === activeSlug) || ALL_PRODUCTS[0],
    [activeSlug]
  );

  const wishlistProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  const featuredProduct =
    ALL_PRODUCTS.find(
      (p) => p.category === 'Full-Body Dolls' && p.title.toLowerCase().includes('life size')
    ) ||
    ALL_PRODUCTS.find((p) => p.category === 'Full-Body Dolls') ||
    ALL_PRODUCTS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0712] text-[#faf5f7] pb-16 md:pb-0">
      <AgeGateModal />

      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection
              featuredProduct={featuredProduct}
              totalCount={ALL_PRODUCTS.length}
              onExploreCatalog={jumpToCatalog}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                document
                  .getElementById('catalog-section')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenProduct={(slug) => navigate('product', slug)}
            />

            <CatalogSection
              products={ALL_PRODUCTS}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenProduct={(slug) => navigate('product', slug)}
              onQuickView={setQuickViewProduct}
            />

            <DiscreetInfoStrip />
          </>
        )}

        {activePage === 'product' && (
          <ProductDetailPage
            product={activeProduct}
            allProducts={ALL_PRODUCTS}
            onBack={() => navigate('home')}
            onOpenProduct={(slug) => navigate('product', slug)}
            onGoCheckout={() => navigate('checkout')}
            onQuickView={setQuickViewProduct}
          />
        )}

        {activePage === 'checkout' && (
          <CheckoutPage
            onBack={() => navigate('home')}
            onTrackOrder={(tid) => {
              setTrackQuery(tid);
              navigate('track');
            }}
          />
        )}

        {activePage === 'track' && <TrackOrderPage initialQuery={trackQuery} />}

        {activePage === 'admin' && <AdminOrdersPage />}

        {activePage === 'wishlist' && (
          <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-6 animate-fade-up">
            <div>
              <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
                Your Private Wishlist ({wishlistProducts.length})
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Saved discreetly in your browser for quick COD ordering.
              </p>
            </div>
            {wishlistProducts.length === 0 ? (
              <div className="p-10 sm:p-12 rounded-3xl bg-[#13101a] border border-white/10 text-center space-y-4">
                <p className="text-zinc-300 text-sm">You haven’t saved any items yet.</p>
                <button
                  onClick={() => navigate('home')}
                  className="px-6 py-3 rounded-full bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Explore All {ALL_PRODUCTS.length} Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {wishlistProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onOpenProduct={(slug) => navigate('product', slug)}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer
        onNavigate={navigate}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      <MobileBottomNav
        activePage={activePage}
        onNavigate={navigate}
        onJumpCatalog={jumpToCatalog}
      />

      <CartDrawer onCheckout={() => navigate('checkout')} />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onOpenFull={(slug) => navigate('product', slug)}
      />

      {/* Floating WhatsApp Concierge (positioned above mobile bottom nav / product bar) */}
      <a
        href={buildWhatsAppOrderUrl('Assalam-o-Alaikum VelvetBox PK, I want to place a discreet COD order.')}
        target="_blank"
        rel="noreferrer"
        title="Chat Discreetly on WhatsApp"
        className={`fixed right-3 sm:right-5 z-30 flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-2xl shadow-emerald-950/80 transition-transform hover:scale-105 ${
          activePage === 'product' ? 'bottom-34 md:bottom-5' : 'bottom-20 md:bottom-5'
        }`}
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp COD</span>
      </a>

      {/* Toast Notifications */}
      <div className="fixed bottom-20 md:bottom-5 left-3 sm:left-5 z-50 flex flex-col gap-2 max-w-[85vw] sm:max-w-xs pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 sm:py-3 rounded-2xl text-xs font-medium shadow-2xl border backdrop-blur-md animate-fade-up ${
              t.tone === 'emerald'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                : t.tone === 'amber'
                ? 'bg-amber-950/90 border-amber-500/40 text-amber-100'
                : 'bg-rose-950/90 border-rose-500/40 text-rose-100'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}

export default App;
