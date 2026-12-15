import React, { useState } from 'react';
import type { Phone, PhoneColorway } from '../types/phone';

interface PhoneVisualProps {
  phone: Phone;
  colorwayIndex?: number;
  className?: string;
  forceSchematic?: boolean;
}

/**
 * Renders either the studio product photo (when available and on default finish)
 * or a precision architectural SVG hardware schematic matching the phone's exact
 * chassis style, camera island layout, and active colorway.
 */
export const PhoneVisual: React.FC<PhoneVisualProps> = ({
  phone,
  colorwayIndex = 0,
  className = '',
  forceSchematic = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const colorway: PhoneColorway =
    phone.colorways[colorwayIndex] ?? phone.colorways[0] ?? {
      name: 'Default',
      hex: '#334155',
      frameHex: '#1E293B',
    };

  const showPhoto = Boolean(phone.imageUrl) && !imgError && !forceSchematic && colorwayIndex === 0;

  if (showPhoto && phone.imageUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800/70 ${className}`}
      >
        <img
          src={phone.imageUrl}
          alt={`${phone.brand} ${phone.model} studio view`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80 dark:from-slate-900 dark:via-slate-800/80 dark:to-slate-900 ${className}`}
    >
      <PhoneChassisSvg phone={phone} colorway={colorway} />
    </div>
  );
};

const PhoneChassisSvg: React.FC<{ phone: Phone; colorway: PhoneColorway }> = ({
  phone,
  colorway,
}) => {
  const isFlip = phone.chassisStyle === 'flip-fold';
  const isFold = phone.chassisStyle === 'book-fold';
  const isCircular = phone.chassisStyle === 'circular-camera';
  const isVisor = phone.chassisStyle === 'pixel-visor';
  const isTriangle = phone.chassisStyle === 'pro-triangle';
  const isRings = phone.chassisStyle === 's-ultra-rings';
  const isGlyph = phone.chassisStyle === 'glyph-dual';
  const isGaming = phone.chassisStyle === 'gaming-bar';

  // Unique gradient IDs scoped per phone + colorway
  const uid = `${phone.id}-${colorway.name.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <svg
      viewBox="0 0 220 220"
      className="h-4/5 w-4/5 drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)]"
      role="img"
      aria-label={`${phone.brand} ${phone.model} in ${colorway.name}`}
    >
      <defs>
        <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colorway.hex} stopOpacity="1" />
          <stop offset="55%" stopColor={colorway.hex} stopOpacity="0.92" />
          <stop offset="100%" stopColor={colorway.frameHex} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`screen-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B1220" />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {isFold ? (
        /* Unfolded dual-pane + hinge spine */
        <g transform="translate(26, 22)">
          <rect
            x="0"
            y="0"
            width="168"
            height="176"
            rx="12"
            fill={colorway.frameHex}
          />
          <rect
            x="3"
            y="3"
            width="162"
            height="170"
            rx="10"
            fill={`url(#screen-${uid})`}
          />
          {/* Subtle inner crease / hinge reflection */}
          <rect x="82" y="3" width="4" height="170" fill="#FFFFFF" opacity="0.08" />
          {/* Display wallpaper abstract geometry */}
          <path
            d="M12 135 C 48 92, 118 110, 156 58 L 156 164 L 12 164 Z"
            fill="#2563EB"
            opacity="0.22"
          />
          <circle cx="132" cy="14" r="2.2" fill="#0F172A" stroke="#475569" strokeWidth="0.8" />
        </g>
      ) : (
        <g>
          {/* Back Chassis (left, slightly recessed) */}
          <g transform="translate(36, 20)">
            <rect
              x="0"
              y="0"
              width="90"
              height="180"
              rx={isRings ? 6 : 16}
              fill={colorway.frameHex}
            />
            <rect
              x="2.5"
              y="2.5"
              width="85"
              height="175"
              rx={isRings ? 4.5 : 14}
              fill={`url(#body-${uid})`}
            />

            {/* Camera module variations */}
            {isTriangle && (
              <g transform="translate(9, 10)">
                <rect x="0" y="0" width="38" height="40" rx="10" fill={colorway.frameHex} opacity="0.85" />
                <circle cx="11" cy="11" r="6.5" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
                <circle cx="11" cy="29" r="6.5" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
                <circle cx="27" cy="20" r="6.5" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
                <circle cx="27" cy="8" r="2.2" fill="#FEF3C7" />
              </g>
            )}

            {isRings && (
              <g transform="translate(10, 11)">
                <circle cx="9" cy="9" r="6.2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
                <circle cx="9" cy="25" r="6.2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
                <circle cx="9" cy="41" r="6.2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
                <circle cx="23" cy="17" r="4.2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="23" cy="29" r="2" fill="#FEF3C7" />
              </g>
            )}

            {isVisor && (
              <g transform="translate(4, 24)">
                <rect x="0" y="0" width="82" height="22" rx="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="18" cy="11" r="5.5" fill="#090D16" stroke="#475569" strokeWidth="1" />
                <circle cx="34" cy="11" r="5.5" fill="#090D16" stroke="#475569" strokeWidth="1" />
                <rect x="46" y="6.5" width="9" height="9" rx="2.5" fill="#090D16" stroke="#475569" strokeWidth="1" />
                <circle cx="68" cy="11" r="2.5" fill="#FEF3C7" />
              </g>
            )}

            {isCircular && (
              <g transform="translate(20, 14)">
                <circle cx="25" cy="25" r="23" fill="#18181B" stroke="#94A3B8" strokeWidth="1.8" />
                <circle cx="25" cy="25" r="19" fill="#09090B" />
                <circle cx="17" cy="17" r="5.2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                <circle cx="33" cy="17" r="5.2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                <rect x="12" y="28" width="10" height="8" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                <circle cx="33" cy="32" r="4.5" fill="#1E293B" stroke="#475569" strokeWidth="1" />
              </g>
            )}

            {isFlip && (
              <g>
                {/* Cover screen spanning upper half */}
                <rect x="5" y="5" width="80" height="78" rx="11" fill="#0F172A" />
                <circle cx="18" cy="68" r="6" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
                <circle cx="34" cy="68" r="6" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
                <line x1="2.5" y1="89" x2="87.5" y2="89" stroke="#0F172A" strokeOpacity="0.25" strokeWidth="1.5" />
              </g>
            )}

            {isGlyph && (
              <g transform="translate(10, 12)">
                <rect x="0" y="0" width="24" height="36" rx="11" fill="#18181B" stroke="#E2E8F0" strokeWidth="1.3" />
                <circle cx="12" cy="11" r="5" fill="#090D16" stroke="#64748B" strokeWidth="1" />
                <circle cx="12" cy="25" r="5" fill="#090D16" stroke="#64748B" strokeWidth="1" />
                <path d="M 38 6 A 26 26 0 0 1 56 36" fill="none" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
                <line x1="35" y1="120" x2="35" y2="152" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
              </g>
            )}

            {isGaming && (
              <g transform="translate(10, 12)">
                <polygon points="0,0 44,0 50,18 40,28 0,28" fill="#111827" stroke="#475569" strokeWidth="1" />
                <circle cx="11" cy="14" r="5.5" fill="#030712" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="25" cy="14" r="5.5" fill="#030712" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="37" cy="10" r="3.5" fill="#030712" stroke="#94A3B8" strokeWidth="0.9" />
                <line x1="16" y1="68" x2="68" y2="128" stroke="#3B82F6" strokeWidth="1.5" strokeOpacity="0.7" />
              </g>
            )}

            {(phone.chassisStyle === 'vertical-pill' || phone.chassisStyle === 'classic-dual') && (
              <g transform="translate(10, 12)">
                <rect x="0" y="0" width="22" height="48" rx="11" fill="#1E293B" fillOpacity="0.85" />
                <circle cx="11" cy="11" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="11" cy="25" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="11" cy="39" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1" />
                <circle cx="29" cy="14" r="2.2" fill="#FEF3C7" />
              </g>
            )}
          </g>

          {/* Front Display Chassis (overlapping right) */}
          <g transform="translate(96, 26)">
            <rect
              x="0"
              y="0"
              width="88"
              height="174"
              rx={isRings ? 6 : 15}
              fill={colorway.frameHex}
            />
            <rect
              x="2.5"
              y="2.5"
              width="83"
              height="169"
              rx={isRings ? 4.5 : 13}
              fill={`url(#screen-${uid})`}
            />
            {/* Minimal clean display reflection */}
            <path
              d="M 10 100 C 34 78, 56 88, 82 52 L 82 165 L 8 165 Z"
              fill="#3B82F6"
              opacity="0.22"
            />
            <rect
              x="2.5"
              y="2.5"
              width="83"
              height="169"
              rx={isRings ? 4.5 : 13}
              fill={`url(#glass-${uid})`}
            />
            {/* Front Camera Cutout */}
            {isTriangle || phone.id === 'apple-iphone-17' ? (
              <rect x="31" y="7" width="26" height="6.5" rx="3.25" fill="#020617" />
            ) : (
              <circle cx="44" cy="9" r="2.4" fill="#020617" stroke="#334155" strokeWidth="0.6" />
            )}
          </g>
        </g>
      )}
    </svg>
  );
};
