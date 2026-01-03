import { useState } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { Button } from '../components/Button';
import { MenuItem, submitOrder } from '../data/menuItems';
import { Check, ArrowRight } from 'lucide-react';

interface CartItem extends MenuItem {
  quantity: number;
}

interface CheckoutPageProps {
  cartItems: CartItem[];
  onClearCart: () => void;
  onNavigate: (page: string) => void;
}

export const CheckoutPage = ({ cartItems, onClearCart, onNavigate }: CheckoutPageProps) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await submitOrder({
        customer: formData,
        items: cartItems.map(i => ({ itemId: i.id, name: i.name, quantity: i.quantity, price: i.price })),
        total
      });
      
      setIsSuccess(true);
      onClearCart();
    } catch (error) {
      console.error(error);
      alert("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="pt-40 pb-20 min-h-screen bg-[#FEFBF6] flex flex-col items-center justify-center text-center px-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-800 mb-8 animate-fade-in">
          <Check size={40} />
        </div>
        <h2 className="text-4xl font-serif text-red-950 mb-4 animate-slide-up">Order Confirmed</h2>
        <p className="text-red-900/60 max-w-md mb-12 animate-slide-up delay-100">
          Thank you, {formData.name}. We have received your order. Our concierge will contact you at {formData.phone} shortly.
        </p>
        <Button variant="outline" onClick={() => onNavigate('home')} className="animate-slide-up delay-200">
          Return Home
        </Button>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="pt-40 pb-20 min-h-screen bg-[#FEFBF6] flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-3xl font-serif text-red-950 mb-6">Your bag is empty</h2>
        <Button variant="primary" onClick={() => onNavigate('menu')}>
          View Collection
        </Button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen bg-[#FEFBF6]">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading title="Complete your request" subtitle="Checkout" />

        <div className="grid md:grid-cols-2 gap-16 mt-12">
          
          {/* Form */}
          <div className="order-2 md:order-1">
            <h3 className="text-xl font-serif text-red-950 mb-8 pb-4 border-b border-red-100">Details</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Full Name</label>
                <input 
                  required
                  className="w-full p-4 bg-white border border-red-100 focus:border-red-950 transition-colors outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Ananya Rao"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Phone</label>
                  <input 
                    required
                    type="tel"
                    className="w-full p-4 bg-white border border-red-100 focus:border-red-950 transition-colors outline-none"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+91"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Email</label>
                  <input 
                    required
                    type="email"
                    className="w-full p-4 bg-white border border-red-100 focus:border-red-950 transition-colors outline-none"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="email@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Delivery Address</label>
                <textarea 
                  required
                  rows={4}
                  className="w-full p-4 bg-white border border-red-100 focus:border-red-950 transition-colors outline-none resize-none"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Street address, City, Pincode"
                />
              </div>

              <div className="pt-8">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-red-950 text-white py-4 px-8 uppercase tracking-[0.2em] text-xs font-bold hover:bg-red-900 transition-all disabled:opacity-70 flex items-center justify-center gap-2 group"
                >
                  {isSubmitting ? 'Processing...' : (
                    <>Confirm Order <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Summary */}
          <div className="order-1 md:order-2">
            <div className="bg-white p-8 border border-red-100 sticky top-32">
              <h3 className="text-xl font-serif text-red-950 mb-8 pb-4 border-b border-red-100">Order Summary</h3>
              
              <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between items-start">
                    <div>
                      <h4 className="font-serif text-red-950">{item.name}</h4>
                      <p className="text-xs text-red-400 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <div className="font-serif text-red-950">₹{item.price * item.quantity}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-red-100 pt-6 space-y-3">
                <div className="flex justify-between text-xs uppercase tracking-wider text-red-900/60">
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>
                <div className="flex justify-between text-xs uppercase tracking-wider text-red-900/60">
                  <span>Taxes (5%)</span>
                  <span>₹{Math.round(total * 0.05)}</span>
                </div>
                <div className="flex justify-between font-serif text-xl text-red-950 pt-4 border-t border-red-100 mt-4">
                  <span>Total</span>
                  <span>₹{Math.round(total * 1.05)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
