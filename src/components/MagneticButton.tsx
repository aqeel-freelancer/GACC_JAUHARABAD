import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  to?: string;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'gold' | 'navy' | 'outline' | 'ghostLight';
  disabled?: boolean;
  ariaLabel?: string;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  to,
  href,
  type = 'button',
  variant = 'gold',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.35 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.16);
    y.set(dy * 0.16);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const triggerRipple = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple: Ripple = {
      id: Date.now(),
      x: e.clientX - rect.left - size / 2,
      y: e.clientY - rect.top - size / 2,
      size,
    };
    setRipples((prev) => [...prev, ripple]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== ripple.id));
    }, 700);
  };

  const variantClasses: Record<string, string> = {
    gold: 'bg-[#D4AF37] text-[#0B1830] hover:bg-[#E5C96B] shadow-sm',
    navy: 'bg-[#0B1830] text-white hover:bg-[#153E75] dark:bg-[#D4AF37] dark:text-[#0B1830] dark:hover:bg-[#E5C96B]',
    outline:
      'border border-[#0B1830]/25 text-[#0B1830] hover:border-[#0B1830] hover:bg-[#0B1830] hover:text-white dark:border-white/25 dark:text-white dark:hover:bg-white dark:hover:text-[#0B1830]',
    ghostLight:
      'border border-white/40 text-white hover:border-[#D4AF37] hover:bg-white/10 backdrop-blur-sm',
  };

  const baseClasses =
    'relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const handleAction = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) return;
    triggerRipple(e);
    if (onClick) onClick(e);
    if (to) navigate(to);
  };

  const innerContent = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="btn-ripple-circle"
          style={{
            width: r.size,
            height: r.size,
            left: r.x,
            top: r.y,
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="inline-block"
    >
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          onClick={triggerRipple}
          className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          aria-label={ariaLabel}
          onClick={handleAction}
          className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}
