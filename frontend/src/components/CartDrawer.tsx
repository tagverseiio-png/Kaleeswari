import { X, Minus, Plus } from 'lucide-react';
import { Button } from './Button';
import { MenuItem } from '../data/menuItems';

interface CartItem extends MenuItem {
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  cartItems: CartItem[];
  onClose: () => void;
  onRemove: (itemId: number) => void;
  onUpdateQuantity: (itemId: number, delta: number) => void;
  onNavigateToMenu: () => void;
  onCheckout?: () => void;
}

export const CartDrawer = ({
  isOpen,
  cartItems,
  onClose,
  onRemove,
  onUpdateQuantity,
  onNavigateToMenu,
  onCheckout
}: CartDrawerProps) => {
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-red-950/20 backdrop-blur-sm z-[60] transition-opacity duration-500"
          onClick={onClose}
        />
      )}

      <div className={`fixed top-0 right-0 h-full w-full md:w-[450px] bg-[#FEFBF6] z-[70] shadow-2xl transform transition-transform duration-700 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-10 border-b border-red-100 flex justify-between items-center">
          <h2 className="font-serif text-3xl text-red-950 italic">Your Selection</h2>
          <button onClick={onClose} className="text-red-300 hover:text-red-950 transition-colors">
            <X size={24} strokeWidth={1} />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-10">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-red-200 space-y-6">
              <span className="font-serif text-xl italic text-red-900/40">Bag is empty</span>
              <Button variant="secondary" onClick={onNavigateToMenu}>Browse Collection</Button>
            </div>
          ) : (
            <div className="space-y-8">
              {cartItems.map(item => (
                <div key={item.id} className="flex gap-6 items-start animate-fade-in">
                  <div className="w-20 h-24 bg-red-50 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale opacity-90 mix-blend-multiply" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-serif text-lg text-red-950 leading-none">{item.name}</h4>
                      <p className="font-serif text-red-950">₹{item.price * item.quantity}</p>
                    </div>
                    <p className="text-xs text-red-400 uppercase tracking-widest mb-4">Qty: {item.quantity}</p>

                    <div className="flex justify-between items-center border-t border-red-100 pt-3">
                      <div className="flex items-center gap-4">
                        <button onClick={() => onUpdateQuantity(item.id, -1)} className="hover:text-amber-600 text-red-900"><Minus size={14} /></button>
                        <button onClick={() => onUpdateQuantity(item.id, 1)} className="hover:text-amber-600 text-red-900"><Plus size={14} /></button>
                      </div>
                      <button onClick={() => onRemove(item.id)} className="text-red-300 hover:text-red-900 text-[10px] uppercase tracking-widest">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-10 bg-red-50">
            <div className="flex justify-between items-center mb-8 border-b border-red-200 pb-4">
              <span className="text-xs uppercase tracking-widest text-red-800">Total</span>
              <span className="font-serif text-3xl text-red-950">₹{cartTotal}</span>
            </div>
            <Button className="w-full" onClick={onCheckout}>
              Checkout
            </Button>
          </div>
        )}
      </div>
    </>
  );
};