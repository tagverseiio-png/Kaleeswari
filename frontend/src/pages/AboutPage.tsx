import { SectionHeading } from '../components/SectionHeading';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SiteConfig } from '../data/menuItems';

interface AboutPageProps {
  siteConfig: SiteConfig | null;
}

export const AboutPage = ({ siteConfig }: AboutPageProps) => {

  if (!siteConfig) return null;

  const { heritage } = siteConfig;

  return (
    <div className="animate-fade-in bg-[#FEFBF6] pt-40">
      <div className="container mx-auto px-6 max-w-5xl">
        <SectionHeading title="Since 1980" subtitle="Heritage" />

        <div className="grid md:grid-cols-2 gap-16 mb-24">
          <RevealOnScroll className="font-serif text-xl md:text-2xl leading-relaxed text-red-950">
            <p className="mb-8 whitespace-pre-line">
              {heritage.story}
            </p>
            <p className="text-red-800/60 text-lg whitespace-pre-line">
              {heritage.mission}
            </p>
          </RevealOnScroll>
          <RevealOnScroll delay={200} className="relative h-[400px] bg-red-50 overflow-hidden">
             <img src={heritage.image} className="w-full h-full object-cover grayscale contrast-125 hover:scale-105 transition-transform duration-[2s]" alt="Tea Estate" />
          </RevealOnScroll>
        </div>

        <div className="border-t border-red-100 pt-16 pb-24 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
           {heritage.stats.map((stat, i) => (
             <RevealOnScroll key={i} delay={i * 100}>
               <div className="font-serif text-4xl text-red-950 mb-2">{stat.val}</div>
               <div className="text-[10px] uppercase tracking-[0.3em] text-red-300">{stat.label}</div>
             </RevealOnScroll>
           ))}
        </div>
      </div>
    </div>
  );
};