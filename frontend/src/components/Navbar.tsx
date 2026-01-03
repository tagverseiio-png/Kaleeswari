import { Menu, X, ShoppingBag } from 'lucide-react';
import { logoUrl } from '../data/menuItems';

interface NavbarProps {
  scrolled: boolean;
  isMenuOpen: boolean;
  cartCount: number;
  onNavigate: (page: string) => void;
  onToggleMenu: () => void;
  onOpenCart: () => void;
}

export const Navbar = ({
  scrolled,
  isMenuOpen,
  cartCount,
  onNavigate,
  onToggleMenu,
  onOpenCart
}: NavbarProps) => {
  return (
    <nav className={`fixed w-full z-50 transition-all duration-700 ease-in-out ${scrolled ? 'bg-[#FEFBF6]/95 backdrop-blur-sm py-4 border-b border-red-100' : 'bg-transparent py-8'}`}>
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex justify-between items-center">

          <div className="hidden md:flex gap-12 w-1/3">
            <button onClick={() => onNavigate('menu')} className="text-[10px] uppercase tracking-[0.25em] font-bold hover:text-amber-700 transition-colors text-red-950">Collection</button>
            <button onClick={() => onNavigate('about')} className="text-[10px] uppercase tracking-[0.25em] font-bold hover:text-amber-700 transition-colors text-red-950">Heritage</button>
          </div>

          <div className="w-1/3 flex justify-center">
            <div
              className="cursor-pointer group text-center"
              onClick={() => onNavigate('home')}
            >
              <img src={logoUrl} alt="Kaleeswari" className="h-16 md:h-24 object-contain transition-transform duration-300 group-hover:scale-105" />
            </div>
          </div>

          <div className="hidden md:flex gap-12 w-1/3 justify-end items-center">
            <button onClick={() => onNavigate('contact')} className="text-[10px] uppercase tracking-[0.25em] font-bold hover:text-amber-700 transition-colors text-red-950">Concierge</button>
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 hover:text-amber-700 transition-colors text-red-950"
            >
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold">Bag</span>
              {cartCount > 0 && <span className="text-[10px] font-serif italic text-red-400">({cartCount})</span>}
            </button>
          </div>

          <div className="md:hidden flex items-center gap-6">
             <button onClick={onOpenCart} className="relative text-red-950">
                <ShoppingBag size={20} strokeWidth={1} />
                {cartCount > 0 && <div className="absolute -top-1 -right-1 w-2 h-2 bg-amber-600 rounded-full"></div>}
             </button>
             <button onClick={onToggleMenu} className="text-red-950">
               {isMenuOpen ? <X size={24} strokeWidth={1} /> : <Menu size={24} strokeWidth={1} />}
             </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 bg-[#FEFBF6] z-40 flex flex-col items-center justify-center animate-fade-in">
          <div className="absolute top-8 w-full flex justify-center">
             <img src={logoUrl} alt="Kaleeswari" className="h-20 object-contain" />
          </div>
          <div className="flex flex-col space-y-10 text-center mt-12">
            {['Home', 'Collection', 'Heritage', 'Concierge'].map((item, i) => (
              <button
                key={item}
                style={{ animationDelay: `${i * 100}ms` }}
                onClick={() => onNavigate(item === 'Collection' ? 'menu' : item === 'Heritage' ? 'about' : item === 'Concierge' ? 'contact' : 'home')}
                className="text-3xl font-serif text-red-950 italic hover:text-amber-700 transition-colors animate-hero-text"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};
