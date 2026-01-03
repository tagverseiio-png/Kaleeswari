import { logoUrl, SiteConfig } from '../data/menuItems';

interface FooterProps {
  onNavigate: (page: string) => void;
  siteConfig: SiteConfig | null;
}

export const Footer = ({ onNavigate, siteConfig }: FooterProps) => {
  if (!siteConfig) return null;

  return (
    <footer className="bg-[#FEFBF6] text-red-950 pt-24 pb-12 border-t border-red-100">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 mb-16 border-b border-red-100 pb-12">

          <div className="md:col-span-1">
            <img src={logoUrl} alt="Kaleeswari" className="h-24 mb-8" />
            <p className="text-xs leading-relaxed font-serif tracking-wide text-red-900/60">
              Crafting moments of serenity through the art of tea. <br/>Since 1980.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
             <div>
                <h4 className="text-amber-700 text-xs font-bold uppercase tracking-[0.2em] mb-8">Social</h4>
                <ul className="space-y-4 text-xs tracking-widest uppercase text-red-900/80">
                  {siteConfig.socialLinks.map((link, i) => (
                    <li key={i}>
                      <a href={link.url} className="hover:text-amber-600 transition-colors">{link.platform}</a>
                    </li>
                  ))}
                </ul>
             </div>
             <div className="text-right md:text-left">
                <h4 className="text-amber-700 text-xs font-bold uppercase tracking-[0.2em] mb-8">Legal</h4>
                <ul className="space-y-4 text-xs tracking-widest uppercase text-red-900/80">
                  {siteConfig.footerLinks.map((link, i) => (
                    <li key={i}>
                      <button onClick={() => onNavigate(link.url)} className="hover:text-amber-600 transition-colors uppercase">
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
             </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-[0.2em] text-red-900/40">
          <p>&copy; 2024 Kaleeswari Tea House.</p>
          <p className="mt-4 md:mt-0">Chennai, India</p>
        </div>
      </div>
    </footer>
  );
};