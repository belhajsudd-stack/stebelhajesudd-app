import React from 'react';

export const MoroccanStarIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <path d="M30 5 L35 25 L55 30 L35 35 L30 55 L25 35 L5 30 L25 25 Z" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="30" cy="30" r="3.5" fill="currentColor" />
  </svg>
);

export const OFFICIAL_LOGO_URL = '/assets/motorxia-logo-transparent.png';

export const MotorxiaLogo: React.FC<{
  compact?: boolean;
  centered?: boolean;
  light?: boolean;
  large?: boolean;
}> = ({ compact = false, centered = false, large = false }) => {
  return (
    <div className={`logo flex items-center min-w-0 ${centered ? 'justify-center' : ''}`}>
      <img
        src={OFFICIAL_LOGO_URL}
        alt="MOTORXIA OIL"
        className={`mx-logo-img block h-auto object-contain shrink-0 ${
          large
            ? 'w-[240px] sm:w-[280px]'
            : compact
            ? 'w-[116px]'
            : 'w-[168px]'
        }`}
      />
    </div>
  );
};

export const MoroccanSidePattern: React.FC = () => (
  <div
    className="pointer-events-none fixed inset-0 mx-star-wallpaper z-0 no-print"
    aria-hidden="true"
  />
);

export const ProductImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover' }) => {
  const [errored, setErrored] = React.useState(false);

  if (errored || !src) {
    return (
      <div className={`flex flex-col items-center justify-center bg-[#F6F4EE] text-black p-3 ${className}`}>
        <MoroccanStarIcon className="w-7 h-7 opacity-60 mb-1" />
        <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

export const formatMAD = (value: number): string => {
  return `${new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(Math.round(value * 100) / 100)} DH`;
};

export const nowTimestamp = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export const todayDate = (): string => {
  return nowTimestamp().slice(0, 10);
};
