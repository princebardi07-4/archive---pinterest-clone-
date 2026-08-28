// components/Logo.jsx — ARCHIVE brand logo & icon components
import React from 'react';

/**
 * ARCHIVE Icon mark: navy file document with photo frame & verified check stamp
 */
export function ArchiveIcon({ className = "w-8 h-8", size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* File Document Base */}
      <path
        d="M20 18C20 13.5817 23.5817 10 28 10H64L84 30V82C84 86.4183 80.4183 90 76 90H28C23.5817 90 20 86.4183 20 82V18Z"
        fill="#1C2740"
      />
      {/* Folded Corner */}
      <path
        d="M64 10V26C64 28.2091 65.7909 30 68 30H84L64 10Z"
        fill="#2E3C5B"
      />
      
      {/* Photo Frame inside document */}
      <g transform="rotate(-3 46 54)">
        <rect
          x="28"
          y="38"
          width="36"
          height="28"
          rx="3"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="1.5"
        />
        {/* Photo Image Placeholder (Sky + Sun + Mountains) */}
        <rect x="31" y="41" width="30" height="20" rx="1.5" fill="#2A3E60" />
        <circle cx="37" cy="46" r="2.5" fill="#FFFFFF" opacity="0.9" />
        <path
          d="M31 59L38 51L45 57L54 48L61 59H31Z"
          fill="#445D85"
        />
        <path
          d="M39 59L45 54L52 59H39Z"
          fill="#637C9F"
          opacity="0.8"
        />
      </g>

      {/* Terracotta Stamp Circle with Checkmark */}
      <circle
        cx="68"
        cy="70"
        r="17"
        fill="#1C2740"
      />
      <circle
        cx="68"
        cy="70"
        r="16"
        stroke="#BD4534"
        strokeWidth="3.5"
        fill="none"
      />
      <circle
        cx="68"
        cy="70"
        r="11.5"
        stroke="#BD4534"
        strokeWidth="1.5"
        fill="none"
        strokeDasharray="3 2"
        opacity="0.6"
      />
      {/* Checkmark in stamp */}
      <path
        d="M62 69.5L66.5 74.5L75 64.5"
        stroke="#BD4534"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Full ARCHIVE Logo with Wordmark and Tagline
 */
export default function Logo({
  variant = "horizontal", // "horizontal" | "compact" | "badge"
  showTagline = true,
  className = ""
}) {
  if (variant === "badge") {
    return (
      <div className={`inline-flex items-center gap-4 bg-[#F2EADB] px-6 py-4 rounded-2xl border border-[#E3D7C3] shadow-sm ${className}`}>
        <ArchiveIcon size={52} className="shrink-0 drop-shadow-sm" />
        <div className="flex flex-col">
          <span className="font-extrabold text-2xl tracking-[0.18em] text-[#1C2740] font-sans leading-none">
            ARCHIVE
          </span>
          <div className="w-full h-[2.5px] bg-[#BD4534] my-1.5 rounded-full" />
          {showTagline && (
            <span className="text-[10px] font-bold tracking-[0.25em] text-[#55677B] uppercase">
              SAVE · SORT · REVISIT
            </span>
          )}
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <ArchiveIcon size={34} className="shrink-0" />
        <div className="flex flex-col">
          <span className="font-extrabold text-xl tracking-[0.14em] text-[#1C2740] font-sans leading-tight">
            ARCHIVE
          </span>
          <div className="w-full h-[2px] bg-[#BD4534] rounded-full" />
        </div>
      </div>
    );
  }

  // Default horizontal (for Navbar)
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <ArchiveIcon size={36} className="shrink-0" />
      <div className="flex flex-col justify-center">
        <span className="font-extrabold text-xl tracking-[0.16em] text-[#1C2740] font-sans leading-none">
          ARCHIVE
        </span>
        <div className="w-full h-[2px] bg-[#BD4534] my-1 rounded-full" />
        {showTagline && (
          <span className="text-[8px] font-bold tracking-[0.22em] text-[#5C6E80] uppercase leading-none">
            SAVE · SORT · REVISIT
          </span>
        )}
      </div>
    </div>
  );
}
