import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PageHeroProps {
  kicker: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  image?: string;
}

export function PageHero({ kicker, title, subtitle, breadcrumb, image }: PageHeroProps) {
  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 bg-[#0B1830] text-white overflow-hidden">
      {image && (
        <>
          <img
            src={image}
            alt={title}
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1830] via-[#0B1830]/75 to-[#0B1830]/80" />
        </>
      )}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-2 text-xs text-white/60 mb-6"
        >
          <Link to="/" className="hover:text-[#D4AF37] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span className="text-[#D4AF37]">{breadcrumb}</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium mb-3"
        >
          {kicker}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.12] tracking-tight text-white max-w-4xl"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-base sm:text-lg leading-relaxed text-white/75 max-w-2xl"
        >
          {subtitle}
        </motion.p>
      </div>
    </section>
  );
}
