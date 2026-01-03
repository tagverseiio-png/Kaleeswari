import { useState, useEffect } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { getSiteConfig, SiteConfig } from '../data/menuItems';

export const TermsPage = () => {
  const [config, setConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
        const data = await getSiteConfig();
        setConfig(data);
    };
    fetchConfig();

    const handleUpdate = async () => {
        const data = await getSiteConfig();
        setConfig(data);
    };
    window.addEventListener('config-updated', handleUpdate);
    return () => window.removeEventListener('config-updated', handleUpdate);
  }, []);

  if (!config) return null;

  return (
    <div className="pt-32 pb-20 min-h-screen bg-[#FEFBF6]">
      <div className="container mx-auto px-6 max-w-4xl">
        <SectionHeading title="Legal" subtitle="Terms & Conditions" />
        
        <div className="mt-16 space-y-12">
          {config.termsContent.map((section, index) => (
            <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <h3 className="text-2xl font-serif text-red-950 mb-4">{section.title}</h3>
              <p className="text-red-900/80 leading-relaxed whitespace-pre-line">{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};