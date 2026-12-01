import React from 'react';

export const HardHatLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 48,
  className = '',
}) => (
  <div className={`inline-flex items-center justify-center gap-2.5 ${className}`}>
    <img
      src="/icons/icon-192.png"
      alt="Orçaí"
      width={size}
      height={size}
      className="rounded-xl shadow-sm shrink-0"
      style={{ width: size, height: size }}
    />
    <span className="titulo text-2xl text-[#0B2A3C] tracking-tight normal-case font-extrabold">
      Orçaí
    </span>
  </div>
);
