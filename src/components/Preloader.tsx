import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CrestLogo } from './CrestLogo';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 950;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        frame = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 160);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B1830] text-white px-6"
          aria-live="polite"
          aria-label="Loading college website"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div className="relative mb-6">
              <CrestLogo size={76} />
            </div>

            <p className="font-serif text-xl sm:text-2xl tracking-tight text-white">
              Govt. Associate College of Commerce
            </p>
            <p className="mt-1.5 text-xs tracking-[0.22em] text-[#D4AF37]">
              Jauharabad · Punjab
            </p>

            {/* Progress track */}
            <div className="relative w-56 h-[2px] bg-white/15 mt-8 overflow-hidden rounded-full shimmer-sweep">
              <motion.div
                className="h-full bg-[#D4AF37]"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.08 }}
              />
            </div>

            <span className="mt-3 font-mono text-xs tabular-nums text-white/60">
              {progress}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
