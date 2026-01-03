import { useState } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { Lock, ArrowRight } from 'lucide-react';
import { loginAdmin } from '../data/menuItems';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onLogin: () => void;
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await loginAdmin(password);
      if (result.success && result.token) {
        login(result.token); // Update React state in context
        onLogin(); // Navigate to admin
      } else {
        setError(result.error || 'Access Denied');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FEFBF6] flex flex-col items-center justify-center animate-fade-in px-6">
      <div className="w-full max-w-md bg-white p-12 border border-red-100 shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-red-950"></div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red-50 rounded-full mix-blend-multiply opacity-50"></div>
        
        <div className="flex justify-center mb-8 text-red-950">
          <Lock size={32} strokeWidth={1} />
        </div>

        <SectionHeading title="Restricted" subtitle="Admin Access" />

        <form onSubmit={handleSubmit} className="mt-12 space-y-8 relative z-10">
          <div>
            <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Passcode</label>
            <input 
              type="password"
              autoFocus
              disabled={loading}
              className={`w-full p-4 bg-[#FEFBF6] border ${error ? 'border-red-500' : 'border-red-100'} focus:border-red-950 transition-colors outline-none font-serif text-lg tracking-widest disabled:opacity-50`}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {error && <p className="text-red-600 text-[10px] uppercase tracking-wider mt-2 absolute">{error}</p>}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-950 text-white py-4 px-8 uppercase tracking-[0.2em] text-xs font-bold hover:bg-red-900 transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
          >
            {loading ? 'Authenticating...' : (
              <>Enter <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
