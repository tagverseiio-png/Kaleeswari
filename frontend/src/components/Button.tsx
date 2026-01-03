import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'icon';
  className?: string;
}

export const Button = ({ children, onClick, variant = 'primary', className = '' }: ButtonProps) => {
  const baseStyle = "px-10 py-4 uppercase tracking-[0.2em] text-xs font-bold transition-all duration-500 ease-out relative overflow-hidden group";
  const variants = {
    primary: "bg-red-950 text-white border border-red-950 hover:text-red-950 shadow-xl shadow-red-900/10",
    secondary: "bg-transparent text-red-950 border border-red-950 hover:text-white",
    outline: "text-white border border-white hover:bg-white hover:text-red-950",
    icon: "px-0 py-0 text-red-950 hover:text-amber-600 border-none"
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {variant !== 'icon' && (
        <span className={`absolute inset-0 w-full h-full bg-${variant === 'primary' ? 'white' : 'red-950'} transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out -z-10`}></span>
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
};
