import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#D4AF37] origin-left z-[60] pointer-events-none"
      aria-hidden="true"
    />
  );
}

interface RevealWordsProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
}

export function RevealWords({ text, className = '', as = 'h2', delay = 0 }: RevealWordsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const words = text.split(' ');
  const Tag = as;

  return (
    <div ref={ref}>
      <Tag className={className}>
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
            <motion.span
              className="inline-block"
              initial={{ y: '105%', opacity: 0 }}
              animate={inView ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
              transition={{
                duration: 0.65,
                delay: delay + idx * 0.045,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

interface MaskImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  caption?: string;
}

export function MaskImageReveal({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  caption,
}: MaskImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some', margin: '0px 0px -70px 0px' });

  return (
    <figure ref={ref} className="w-full">
      <div className={`relative overflow-hidden ${className}`}>
        <motion.div
          initial={{ clipPath: 'inset(20% 8% 20% 8%)', scale: 1.15, opacity: 0.3 }}
          animate={
            inView
              ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }
              : { clipPath: 'inset(20% 8% 20% 8%)', scale: 1.15, opacity: 0.3 }
          }
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className={imgClassName}
          />
        </motion.div>
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-[#0B1830]/60 dark:text-[#F5F7FA]/60 font-serif italic">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({ target, suffix = '', className = '' }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1100;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {count}
      {suffix}
    </span>
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionFade({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 56, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -70px 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
