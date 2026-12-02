import React from 'react';

interface DefinityLogoProps {
  className?: string;
}

export const DefinityLogo: React.FC<DefinityLogoProps> = ({className = 'h-7 w-7'}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="definitySky" x1="8" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>
      {/* Open dictionary book */}
      <path
        d="M11 42C17.5 39 25 40 32 44.5C39 40 46.5 39 53 42V50.5C46.5 47.5 39 48.5 32 52.5C25 48.5 17.5 47.5 11 50.5V42Z"
        fill="#16161B"
        stroke="url(#definitySky)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M32 44.5V52" stroke="#7DD3FC" strokeWidth="1.8" strokeLinecap="round" />

      {/* Infinity loop */}
      <path
        d="M32 26C37.5 17.5 50 17.5 50 26C50 34.5 37.5 34.5 32 26C26.5 17.5 14 17.5 14 26C14 34.5 26.5 34.5 32 26Z"
        stroke="url(#definitySky)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Knowledge nodes */}
      <circle cx="19" cy="26" r="2.5" fill="#121214" stroke="#BAE6FD" strokeWidth="1.5" />
      <circle cx="32" cy="26" r="2.8" fill="#7DD3FC" />
      <circle cx="45" cy="26" r="2.5" fill="#121214" stroke="#BAE6FD" strokeWidth="1.5" />
      <circle cx="32" cy="13.5" r="2" fill="#BAE6FD" />
      <path
        d="M32 16V22"
        stroke="#7DD3FC"
        strokeWidth="1.5"
        strokeDasharray="2 2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
