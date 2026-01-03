import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { LoginPage } from './pages/LoginPage';
import { MenuItem, getSiteConfig, SiteConfig } from './data/menuItems';
import { useAuth } from './context/AuthContext';

interface CartItem extends MenuItem {
  quantity: number;
}

export default function App() {
  // Initialize state from URL
  const getPageFromPath = () => {
    const path = window.location.pathname.replace('/', '');
    const validPages = ['home', 'menu', 'about', 'contact', 'admin', 'checkout', 'privacy', 'terms', 'login'];
    if (path === '') return 'home';
    return validPages.includes(path) ? path : 'home';
  };

  const { isAuthenticated, login, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState(getPageFromPath());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    
    // Handle browser back/forward buttons
    const handlePopState = () => {
      setCurrentPage(getPageFromPath());
    };
    window.addEventListener('popstate', handlePopState);

    // Initial Fetch
    const fetchConfig = async () => {
       const config = await getSiteConfig();
       setSiteConfig(config);
    };
    fetchConfig();

    const handleConfigUpdate = async () => {
       const config = await getSiteConfig();
       setSiteConfig(config);
    };
    window.addEventListener('config-updated', handleConfigUpdate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('config-updated', handleConfigUpdate);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const handleLogin = () => {
    // Context login is handled inside LoginPage, this just handles navigation
    navigateTo('admin');
  };

  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center bg-[#FEFBF6] text-red-950 font-serif">Loading...</div>;
  }

  const addToCart = (item: MenuItem) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setNotification(`${item.name} added.`);
    setIsCartOpen(true);
    setTimeout(() => setNotification(null), 3000);
  };

  const removeFromCart = (itemId: number) => {
    setCartItems(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: number, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navigateTo = (page: string) => {
    setCurrentPage(page);
    setIsMenuOpen(false);
    if (page === 'checkout') setIsCartOpen(false);
    
    // Update URL without reload
    const url = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== url) {
      window.history.pushState({}, '', url);
    }
  };

  const handleNavigateToMenu = () => {
    setIsCartOpen(false);
    navigateTo('menu');
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigateTo('checkout');
  };

  const styles = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes lineGrow {
      from { height: 0; }
      to { height: 5rem; }
    }
    @keyframes kenBurns {
      from { transform: scale(1.1); }
      to { transform: scale(1); }
    }
    .animate-hero-text {
      animation: fadeInUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      opacity: 0;
    }
    .animate-hero-line {
      animation: lineGrow 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }
    .animate-hero-img {
      animation: kenBurns 10s ease-out forwards;
    }
    .delay-100 { animation-delay: 0.1s; }
    .delay-200 { animation-delay: 0.2s; }
    .delay-300 { animation-delay: 0.3s; }
    .delay-500 { animation-delay: 0.5s; }
    .delay-700 { animation-delay: 0.7s; }
    .delay-1000 { animation-delay: 1s; }
  `;

  return (
    <div className="font-sans text-red-950 bg-[#FEFBF6] min-h-screen flex flex-col selection:bg-red-950 selection:text-white">
      <style>{styles}</style>

      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cartItems}
        onClose={() => setIsCartOpen(false)}
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
        onNavigateToMenu={handleNavigateToMenu}
        onCheckout={handleCheckout}
      />

      {notification && (
        <div className="fixed bottom-12 right-12 bg-white border border-red-100 shadow-2xl px-8 py-4 z-[80] flex items-center gap-4 animate-slide-up">
          <div className="w-1 h-1 bg-red-950 rounded-full"></div>
          <span className="text-xs uppercase tracking-[0.2em] font-bold text-red-950">{notification}</span>
        </div>
      )}

      {currentPage !== 'admin' && currentPage !== 'login' && (
        <Navbar
          scrolled={scrolled}
          isMenuOpen={isMenuOpen}
          cartCount={cartCount}
          onNavigate={navigateTo}
          onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      <main className="flex-grow">
        {currentPage === 'home' && <HomePage onNavigate={navigateTo} siteConfig={siteConfig} />}
        {currentPage === 'menu' && <MenuPage onAddToCart={addToCart} />}
        {currentPage === 'about' && <AboutPage siteConfig={siteConfig} />}
        {currentPage === 'contact' && <ContactPage siteConfig={siteConfig} />}
        
        {/* Protected Admin Route */}
        {currentPage === 'admin' && (
          isAuthenticated ? <AdminPage /> : <LoginPage onLogin={handleLogin} />
        )}
        {currentPage === 'login' && <LoginPage onLogin={handleLogin} />}

        {currentPage === 'checkout' && <CheckoutPage cartItems={cartItems} onClearCart={clearCart} onNavigate={navigateTo} />}
        {currentPage === 'privacy' && <PrivacyPage />}
        {currentPage === 'terms' && <TermsPage />}
      </main>

      {currentPage !== 'admin' && currentPage !== 'login' && <Footer onNavigate={navigateTo} siteConfig={siteConfig} />}
    </div>
  );
}

