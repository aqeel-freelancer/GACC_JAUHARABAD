import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export function CustomCursor() {
  const { cursorLabel } = useApp();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(true);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { damping: 28, stiffness: 320, mass: 0.4 });
  const springY = useSpring(mouseY, { damping: 28, stiffness: 320, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setHidden(false);
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, [role="button"], input, textarea, select')) {
        setHovering(true);
      } else {
        setHovering(false);
      }
    };

    const onLeave = () => setHidden(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled || hidden) return null;

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <motion.div
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border border-[#D4AF37]/80 transition-colors"
        style={{
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: cursorLabel ? 78 : hovering ? 46 : 26,
          height: cursorLabel ? 78 : hovering ? 46 : 26,
          backgroundColor: cursorLabel
            ? 'rgba(11, 24, 48, 0.88)'
            : hovering
            ? 'rgba(212, 175, 55, 0.14)'
            : 'rgba(212, 175, 55, 0)',
        }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {cursorLabel ? (
          <span className="text-[11px] font-medium tracking-wide text-[#D4AF37] whitespace-nowrap">
            {cursorLabel}
          </span>
        ) : (
          <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
        )}
      </motion.div>
    </div>
  );
}
