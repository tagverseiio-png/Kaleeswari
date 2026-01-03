import { useState, useEffect } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { MenuItem, getCategories, getMenuItems } from '../data/menuItems';
import { Loader2 } from 'lucide-react';

interface MenuPageProps {
  onAddToCart: (item: MenuItem) => void;
}

export const MenuPage = ({ onAddToCart }: MenuPageProps) => {
  const [categories, setCategories] = useState<string[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    window.addEventListener('menu-updated', loadData);
    return () => window.removeEventListener('menu-updated', loadData);
  }, []);

  const loadData = async () => {
    const fetchedCategories = await getCategories();
    setCategories(fetchedCategories);
    const fetchedItems = await getMenuItems();
    setItems(fetchedItems);
    
    // Set default category if not set or if current selection is invalid
    if (activeCategory === '' || !fetchedCategories.includes(activeCategory)) {
        if (fetchedCategories.length > 0) {
            setActiveCategory(fetchedCategories[0]);
        }
    }
    setIsLoading(false);
  };

  // Handle case where activeCategory might still be empty after load (if activeCategory logic in useEffect deps is tricky)
  useEffect(() => {
      if (activeCategory === '' && categories.length > 0) {
          setActiveCategory(categories[0]);
      }
  }, [categories, activeCategory]);


  return (
    <div className="pt-40 min-h-screen bg-[#FEFBF6] animate-fade-in">
      <div className="container mx-auto px-6 pb-24">
        <SectionHeading title="The Collection" subtitle="Menu" />

        {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="animate-spin text-red-950 mb-4" size={48} />
                <p className="font-serif text-red-950/60 italic">Loading Collection...</p>
            </div>
        ) : categories.length > 0 ? (
            <>
                <div className="flex justify-center gap-12 mb-24 border-b border-red-100 pb-6 overflow-x-auto">
                {categories.map(cat => (
                    <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 relative whitespace-nowrap ${
                        activeCategory === cat
                        ? 'text-red-950'
                        : 'text-red-300 hover:text-red-800'
                    }`}
                    >
                    {cat}
                    <span className={`absolute -bottom-6 left-0 w-full h-[1px] bg-red-950 transition-all duration-300 ${activeCategory === cat ? 'scale-x-100' : 'scale-x-0'}`}></span>
                    </button>
                ))}
                </div>

                <div className="max-w-4xl mx-auto grid md:grid-cols-1 gap-16">
                {items.filter(item => item.category === activeCategory).map((item, index) => (
                    <RevealOnScroll key={item.id} delay={index * 100}>
                    <div className="group flex flex-col md:flex-row gap-8 items-center md:items-start">
                        <div className="w-full md:w-48 h-32 md:h-32 overflow-hidden bg-red-50 relative">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                        </div>
                        <div className="flex-grow w-full">
                        <div className="flex justify-between items-baseline mb-3">
                            <h3 className="text-2xl font-serif text-red-950 group-hover:text-amber-700 transition-colors">{item.name}</h3>
                            <span className="text-xl font-serif text-red-950">₹{item.price}</span>
                        </div>
                        <div className="h-[1px] w-full bg-red-100 mb-4 group-hover:bg-red-200 transition-colors relative overflow-hidden">
                            <div className="absolute inset-0 bg-red-400 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="text-red-800/60 font-light italic">{item.description}</p>
                            <button
                            onClick={() => onAddToCart(item)}
                            className="text-[10px] uppercase tracking-[0.2em] font-bold text-red-950 border border-red-200 px-4 py-2 hover:bg-red-950 hover:text-white transition-all"
                            >
                            Add
                            </button>
                        </div>
                        </div>
                    </div>
                    </RevealOnScroll>
                ))}
                {items.filter(item => item.category === activeCategory).length === 0 && (
                    <div className="text-center font-serif text-red-300 italic">No items in this collection yet.</div>
                )}
                </div>
            </>
        ) : (
            <div className="text-center font-serif text-red-300 italic mt-12">The menu is currently being updated. Please check back soon.</div>
        )}
      </div>
    </div>
  );
};