import React, { useState } from 'react';
import { Layers, Columns3 } from 'lucide-react';
import type { Phone } from '../types/phone';

interface SizeComparatorProps {
  phones: Phone[];
}

const OUTLINE_COLORS = [
  { stroke: '#1D4ED8', fill: 'rgba(29, 78, 216, 0.10)', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-700 dark:bg-blue-400' },
  { stroke: '#0F766E', fill: 'rgba(15, 118, 110, 0.10)', text: 'text-teal-700 dark:text-teal-400', dot: 'bg-teal-700 dark:bg-teal-400' },
  { stroke: '#B45309', fill: 'rgba(180, 83, 9, 0.10)', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-700 dark:bg-amber-400' },
];

export const SizeComparator: React.FC<SizeComparatorProps> = ({ phones }) => {
  const [mode, setMode] = useState<'side-by-side' | 'overlay'>('side-by-side');
  const [showUnfolded, setShowUnfolded] = useState(false);

  if (phones.length === 0) return null;

  // Scale factor: 1 mm = 1.95 px in SVG coordinates
  const SCALE = 1.95;
  const maxHeightMm = Math.max(...phones.map((p) => p.metrics.heightMm));
  const hasAnyFoldable = phones.some((p) => p.metrics.unfoldedWidthMm);

  const getEffectiveWidth = (p: Phone) =>
    showUnfolded && p.metrics.unfoldedWidthMm ? p.metrics.unfoldedWidthMm : p.metrics.widthMm;

  const getEffectiveThickness = (p: Phone) =>
    showUnfolded && p.metrics.unfoldedThicknessMm
      ? p.metrics.unfoldedThicknessMm
      : p.metrics.thicknessMm;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            True-Scale Physical Size Comparison
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Rendered at proportional millimeter scale ({phones.length} device
            {phones.length > 1 ? 's' : ''}) including height, width, corner radius, and thickness
            profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAnyFoldable && (
            <button
              type="button"
              onClick={() => setShowUnfolded((v) => !v)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showUnfolded
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {showUnfolded ? 'Foldable: Unfolded' : 'Foldable: Closed'}
            </button>
          )}

          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMode('side-by-side')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'side-by-side'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Side-by-Side</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('overlay')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'overlay'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stacked Overlay</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Viewport */}
      {mode === 'side-by-side' ? (
        <div className="mt-6 flex flex-wrap items-end justify-center gap-8 sm:gap-12">
          {phones.map((phone, idx) => {
            const wMm = getEffectiveWidth(phone);
            const hMm = phone.metrics.heightMm;
            const tMm = getEffectiveThickness(phone);
            const wPx = wMm * SCALE;
            const hPx = hMm * SCALE;
            const rPx = phone.metrics.cornerRadiusMm * SCALE;
            const palette = OUTLINE_COLORS[idx % OUTLINE_COLORS.length];

            return (
              <div key={phone.id} className="flex flex-col items-center">
                <div className="mb-2 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {hMm.toFixed(1)} × {wMm.toFixed(1)} × {tMm.toFixed(1)} mm
                </div>

                {/* Front Silhouette */}
                <div
                  className="flex items-end justify-center"
                  style={{ height: `${maxHeightMm * SCALE + 8}px` }}
                >
                  <svg
                    width={wPx + 8}
                    height={hPx + 8}
                    viewBox={`0 0 ${wPx + 8} ${hPx + 8}`}
                    role="img"
                    aria-label={`${phone.model} physical silhouette`}
                  >
                    <rect
                      x={4}
                      y={4}
                      width={wPx}
                      height={hPx}
                      rx={rPx}
                      fill={palette.fill}
                      stroke={palette.stroke}
                      strokeWidth={2}
                    />
                    {/* Inner Display Footprint */}
                    <rect
                      x={8.5}
                      y={8.5}
                      width={wPx - 9}
                      height={hPx - 9}
                      rx={Math.max(4, rPx - 3)}
                      fill="none"
                      stroke={palette.stroke}
                      strokeOpacity={0.45}
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                    {/* Camera Punch / Pill */}
                    {phone.brand === 'Apple' ? (
                      <rect
                        x={4 + wPx / 2 - 14}
                        y={13}
                        width={28}
                        height={7}
                        rx={3.5}
                        fill={palette.stroke}
                        opacity={0.75}
                      />
                    ) : (
                      <circle
                        cx={4 + wPx / 2}
                        cy={15}
                        r={3}
                        fill={palette.stroke}
                        opacity={0.75}
                      />
                    )}
                    {/* Screen Diagonal Label */}
                    <text
                      x={4 + wPx / 2}
                      y={4 + hPx / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={palette.stroke}
                      fontSize="12"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {phone.metrics.screenInches}"
                    </text>
                  </svg>
                </div>

                {/* Thickness Side Profile Strip */}
                <div className="mt-3 flex flex-col items-center">
                  <div
                    className="rounded-full"
                    style={{
                      width: `${wPx * 0.72}px`,
                      height: `${Math.max(5, tMm * 1.4)}px`,
                      backgroundColor: palette.stroke,
                      opacity: 0.85,
                    }}
                    title={`Thickness: ${tMm} mm`}
                  />
                  <span className="mt-1 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                    {tMm.toFixed(1)} mm thick · {phone.metrics.weightG} g
                  </span>
                </div>

                <div className={`mt-2 text-xs font-semibold ${palette.text}`}>
                  {phone.brand} {phone.model}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Stacked Overlay Mode aligned bottom-left */
        <div className="mt-6 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-7">
            {(() => {
              const maxW = Math.max(...phones.map((p) => getEffectiveWidth(p))) * SCALE;
              const maxH = maxHeightMm * SCALE;
              const pad = 16;
              return (
                <svg
                  width={maxW + pad * 2}
                  height={maxH + pad * 2}
                  viewBox={`0 0 ${maxW + pad * 2} ${maxH + pad * 2}`}
                  className="max-w-full"
                >
                  {/* Baseline grid */}
                  <line
                    x1={pad}
                    y1={pad + maxH}
                    x2={pad + maxW + 10}
                    y2={pad + maxH}
                    stroke="#94A3B8"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                  <line
                    x1={pad}
                    y1={pad - 6}
                    x2={pad}
                    y2={pad + maxH}
                    stroke="#94A3B8"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                  {phones.map((phone, idx) => {
                    const wPx = getEffectiveWidth(phone) * SCALE;
                    const hPx = phone.metrics.heightMm * SCALE;
                    const rPx = phone.metrics.cornerRadiusMm * SCALE;
                    const palette = OUTLINE_COLORS[idx % OUTLINE_COLORS.length];
                    const y = pad + (maxH - hPx);

                    return (
                      <rect
                        key={phone.id}
                        x={pad}
                        y={y}
                        width={wPx}
                        height={hPx}
                        rx={rPx}
                        fill={palette.fill}
                        stroke={palette.stroke}
                        strokeWidth={2}
                      />
                    );
                  })}
                </svg>
              );
            })()}
          </div>

          <div className="space-y-3 md:col-span-5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Overlay Legend & Millimeter Deltas
            </div>
            {phones.map((phone, idx) => {
              const palette = OUTLINE_COLORS[idx % OUTLINE_COLORS.length];
              const base = phones[0];
              const hDiff = phone.metrics.heightMm - base.metrics.heightMm;
              const wDiff = getEffectiveWidth(phone) - getEffectiveWidth(base);
              const weightDiff = phone.metrics.weightG - base.metrics.weightG;

              return (
                <div
                  key={phone.id}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-sm ${palette.dot}`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {phone.brand} {phone.model}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                    {phone.metrics.heightMm.toFixed(1)} × {getEffectiveWidth(phone).toFixed(1)} ×{' '}
                    {getEffectiveThickness(phone).toFixed(1)} mm · {phone.metrics.weightG} g
                  </div>
                  {idx > 0 && (
                    <div className="mt-1 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      vs {base.model}: {hDiff >= 0 ? `+${hDiff.toFixed(1)}` : hDiff.toFixed(1)} mm H ·{' '}
                      {wDiff >= 0 ? `+${wDiff.toFixed(1)}` : wDiff.toFixed(1)} mm W ·{' '}
                      {weightDiff >= 0 ? `+${weightDiff}` : weightDiff} g
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
