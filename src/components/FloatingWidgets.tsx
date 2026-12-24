import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, CheckCircle2, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { COLLEGE_INFO } from '../data/collegeData';

export function FloatingWidgets() {
  const { toastMessage } = useApp();
  const [showTop, setShowTop] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setShowTop(y > 420);
      setScrollPct(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappUrl = `https://wa.me/${COLLEGE_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Assalam-o-Alaikum, I would like information about admissions at Govt. Associate College of Commerce, Jauharabad.'
  )}`;

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scrollPct / 100) * circumference;

  return (
    <>
      {/* Subtle bottom-right controls */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-2.5">
        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ duration: 0.25 }}
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="relative w-11 h-11 rounded-full bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white shadow-lg flex items-center justify-center cursor-pointer hover:text-[#D4AF37] transition-colors"
            >
              <svg
                className="w-11 h-11 -rotate-90 absolute inset-0"
                viewBox="0 0 44 44"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.14"
                  strokeWidth="2"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={radius}
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="2"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                />
              </svg>
              <ArrowUp className="w-4 h-4 relative z-10" />
            </motion.button>
          )}
        </AnimatePresence>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message college office on WhatsApp"
          className="w-12 h-12 rounded-full bg-[#087F5B] hover:bg-[#06694B] text-white shadow-lg flex items-center justify-center transition-transform duration-200 hover:scale-105"
          title="WhatsApp Enquiry"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      </div>

      {/* Global Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[95] bg-[#0B1830] text-white border border-[#D4AF37]/40 px-5 py-3 shadow-2xl flex items-center gap-2.5 text-sm max-w-[90vw]"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
