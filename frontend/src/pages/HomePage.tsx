import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';
import { SectionHeading } from '../components/SectionHeading';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { logoUrl, getMenuItems, SiteConfig, MenuItem } from '../data/menuItems';

interface HomePageProps {
  onNavigate: (page: string) => void;
  siteConfig: SiteConfig | null;
}

export const HomePage = ({ onNavigate, siteConfig }: HomePageProps) => {
  const [loaded, setLoaded] = useState(false);
  const [signatureItems, setSignatureItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    setLoaded(true);
    loadData();
    
    const handleMenuUpdate = () => loadData();
    
    window.addEventListener('menu-updated', handleMenuUpdate);
    
    return () => {
      window.removeEventListener('menu-updated', handleMenuUpdate);
    };
  }, []);

  const loadData = async () => {
    const allItems = await getMenuItems();
    const filtered = allItems.filter(item => item.category === 'Signature').slice(0, 3);
    setSignatureItems(filtered);
  };

  if (!siteConfig) return <div className="h-screen flex items-center justify-center bg-[#FEFBF6]">Loading...</div>;

  const { hero } = siteConfig;

  return (
    <div className="bg-[#FEFBF6]">
      <section className="relative h-screen flex flex-col justify-center overflow-hidden">
        <div className="absolute top-0 right-0 w-full md:w-[55%] h-full z-0 overflow-hidden">
          <div className={`w-full h-full bg-red-50 transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
            <img
              src={hero.image}
              alt="Hero"
              className="w-full h-full object-cover grayscale md:grayscale-0 md:opacity-90 animate-hero-img origin-center"
            />
          </div>
          <div className="absolute inset-0 bg-[#FEFBF6]/10"></div>
          <div className="absolute bottom-12 right-12 opacity-10 hidden md:block">
             <img src={logoUrl} alt="Watermark" className="w-80 grayscale contrast-200" />
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-6 md:px-12 h-full flex flex-col justify-center pointer-events-none">
          <div className="md:w-1/2 pointer-events-auto mt-16 md:mt-0">
            <h1 className="text-5xl md:text-7xl font-serif text-red-950 mb-8 leading-[0.85] tracking-tight">
              <span className="block overflow-hidden"><span className="block animate-hero-text delay-100">{hero.titleTop}</span></span>
              <span className="block overflow-hidden"><span className="block italic text-amber-600 animate-hero-text delay-200">{hero.titleMiddle}</span></span>
              <span className="block overflow-hidden"><span className="block animate-hero-text delay-300">{hero.titleBottom}</span></span>
            </h1>

            <div className="overflow-hidden mb-12">
              <p className="text-sm md:text-base uppercase tracking-[0.2em] text-red-950 max-w-sm leading-loose animate-hero-text delay-500 font-medium">
                {hero.description}
              </p>
            </div>

            <div className="flex gap-6 animate-hero-text delay-700 opacity-0" style={{ animationFillMode: 'forwards' }}>
              <Button onClick={() => onNavigate('menu')}>Explore Menu</Button>
              <button onClick={() => onNavigate('about')} className="px-10 py-4 uppercase tracking-[0.2em] text-xs font-bold text-red-950 hover:text-amber-700 transition-colors flex items-center gap-2 group">
                Our Story <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 md:left-12 transform -translate-x-1/2 md:translate-x-0 flex flex-col items-center gap-4 animate-hero-text delay-1000">
           <span className="text-[10px] uppercase tracking-[0.3em] text-red-950 font-bold">Scroll</span>
           <div className="w-[1px] h-12 bg-red-950/30 overflow-hidden relative">
             <div className="absolute top-0 left-0 w-full h-full bg-red-950 animate-hero-line"></div>
           </div>
        </div>
      </section>

      <section className="py-32 bg-[#FEFBF6]">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <RevealOnScroll>
            <div className="w-[1px] h-20 bg-red-200 mx-auto mb-10"></div>
          </RevealOnScroll>

          <RevealOnScroll delay={200}>
            <p className="text-2xl md:text-4xl font-serif text-red-950 leading-snug font-light">
              "{siteConfig.homeQuote}"
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={400}>
            <div className="mt-12 flex justify-center">
               <img src={logoUrl} alt="Kaleeswari Essence" className="h-14 md:h-20 opacity-80" />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="py-24 bg-[#FFF8F0]">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-20 items-center">
             <div className="order-2 md:order-1">
               <SectionHeading title="Signature Blends" subtitle="Curated" align="left" />
               <div className="space-y-12">
                 {signatureItems.map((item) => (
                   <RevealOnScroll key={item.id} delay={100}>
                     <div className="group cursor-pointer" onClick={() => onNavigate('menu')}>
                       <div className="flex justify-between items-baseline border-b border-red-200 pb-4 mb-2 group-hover:border-red-950 transition-colors duration-500">
                         <h3 className="text-2xl font-serif text-red-950">{item.name}</h3>
                         <span className="font-serif text-red-950">₹{item.price}</span>
                       </div>
                       <p className="text-red-800/60 text-sm font-light group-hover:text-red-900 transition-colors">{item.description}</p>
                     </div>
                   </RevealOnScroll>
                 ))}
                 {signatureItems.length === 0 && (
                   <p className="text-red-300 italic font-serif">Our signature collection is being curated...</p>
                 )}
               </div>
               <RevealOnScroll delay={300} className="mt-16">
                 <Button variant="secondary" onClick={() => onNavigate('menu')}>View Full Collection</Button>
               </RevealOnScroll>
             </div>

             <div className="order-1 md:order-2 relative">
               <RevealOnScroll delay={200}>
                 <div className="aspect-[3/4] overflow-hidden bg-red-100 relative group">
                   <img
                     src={siteConfig.homeSignatureImage}
                     className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                     alt="Signature"
                   />
                   <div className="absolute inset-0 bg-red-950/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                 </div>
               </RevealOnScroll>
               <RevealOnScroll delay={400} className="absolute -bottom-10 -left-10 bg-[#FEFBF6] p-8 shadow-xl max-w-xs hidden md:block z-10 border border-red-50">
                 <p className="font-serif italic text-red-900">"{siteConfig.homeSignatureQuote}"</p>
               </RevealOnScroll>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
};