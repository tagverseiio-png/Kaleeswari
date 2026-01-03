import { RevealOnScroll } from './RevealOnScroll';

interface SectionHeadingProps {
  title: string;
  subtitle: string;
  align?: 'center' | 'left';
  dark?: boolean;
}

export const SectionHeading = ({ title, subtitle, align = "center", dark = false }: SectionHeadingProps) => (
  <RevealOnScroll className={`mb-20 ${align === "center" ? "text-center" : "text-left"}`}>
    <span className={`block text-xs font-bold tracking-[0.3em] uppercase mb-6 ${dark ? "text-amber-400" : "text-amber-700"}`}>
      {subtitle}
    </span>
    <h2 className={`text-5xl md:text-6xl font-serif font-light ${dark ? "text-white" : "text-red-950"}`}>
      {title}
    </h2>
  </RevealOnScroll>
);
