import { COLLEGE_MEDIA } from '../data/collegeData';

interface CrestLogoProps {
  className?: string;
  size?: number;
  monochrome?: 'gold' | 'navy' | 'white';
}

export function CrestLogo({ className = '', size = 40 }: CrestLogoProps) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-[22%] bg-white overflow-hidden ring-1 ring-[#D4AF37]/45 shadow-sm shrink-0 ${className}`}
    >
      <img
        src={COLLEGE_MEDIA.officialLogo}
        alt="Official logo of Govt. Associate College of Commerce, Jauharabad"
        width={size}
        height={size}
        className="w-full h-full object-contain"
      />
    </span>
  );
}
