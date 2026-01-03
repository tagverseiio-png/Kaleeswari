import { useState } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { Button } from '../components/Button';
import { SiteConfig, submitContact } from '../data/menuItems';
import { Loader2 } from 'lucide-react';

interface ContactPageProps {
  siteConfig: SiteConfig | null;
}

export const ContactPage = ({ siteConfig }: ContactPageProps) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    setSubmissionStatus('idle');

    try {
      await submitContact(formData);
      setSubmissionStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      setSubmissionStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!siteConfig) {
    return (
      <div className="pt-40 min-h-screen bg-[#FEFBF6] flex justify-center">
         <Loader2 className="animate-spin text-red-950" size={32} />
      </div>
    );
  }

  const { address, phone, email, hours } = siteConfig.contactDetails;

  return (
    <div className="pt-40 min-h-screen bg-[#FEFBF6] animate-fade-in flex flex-col items-center">
      <SectionHeading title="Get in Touch" subtitle="Contact" />

      <RevealOnScroll className="container mx-auto px-6 max-w-4xl bg-white shadow-2xl p-12 md:p-20 border border-red-50">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h4 className="font-serif text-2xl text-red-950 mb-8">Flagship Store</h4>
            <div className="space-y-6 text-sm tracking-wide text-red-800/80 font-light leading-relaxed">
              <p className="whitespace-pre-line">{address}</p>
              <p>{phone}</p>
              <p>{email}</p>
            </div>
            <div className="mt-12">
              <p className="text-xs uppercase tracking-[0.2em] text-red-300 mb-4">Hours</p>
              <p className="font-serif text-lg text-red-950">{hours}</p>
            </div>
          </div>

          <div>
             <form className="space-y-8" onSubmit={handleSubmit}>
               <div>
                  <input 
                    type="text" 
                    placeholder="NAME" 
                    className="w-full border-b border-red-200 py-3 text-xs tracking-[0.2em] outline-none focus:border-red-950 transition-colors bg-transparent placeholder-red-300 text-red-950"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
               </div>
               <div>
                  <input 
                    type="email" 
                    placeholder="EMAIL" 
                    className="w-full border-b border-red-200 py-3 text-xs tracking-[0.2em] outline-none focus:border-red-950 transition-colors bg-transparent placeholder-red-300 text-red-950" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
               </div>
               <div>
                  <textarea 
                    placeholder="MESSAGE" 
                    rows={3} 
                    className="w-full border-b border-red-200 py-3 text-xs tracking-[0.2em] outline-none focus:border-red-950 transition-colors resize-none bg-transparent placeholder-red-300 text-red-950"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  ></textarea>
               </div>
               
               <Button className="w-full mt-4" disabled={isSubmitting}>
                 {isSubmitting ? 'Sending...' : 'Send Request'}
               </Button>

               {submissionStatus === 'success' && (
                 <p className="text-green-800 text-xs uppercase tracking-widest text-center animate-fade-in">Message sent successfully.</p>
               )}
               {submissionStatus === 'error' && (
                 <p className="text-red-600 text-xs uppercase tracking-widest text-center animate-fade-in">Failed to send message.</p>
               )}
             </form>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
};