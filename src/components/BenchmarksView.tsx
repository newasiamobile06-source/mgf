import React, { useState, useMemo } from 'react';
import { ArrowUpRight, Plus, Check } from 'lucide-react';
import type { Phone, PhoneMetrics } from '../types/phone';

interface BenchmarksViewProps {
  phones: Phone[];
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onSelectPhone: (id: string) => void;
}

type LeaderboardMetricKey =
  | 'antutuV10'
  | 'geekbenchMulti'
  | 'geekbenchSingle'
  | 'gpu3dMarkWildLifeExtreme'
  | 'activeUseHours'
  | 'peakNitsMeasured'
  | 'chargeZeroToHundredMin';

const METRICS: {
  key: LeaderboardMetricKey;
  label: string;
  description: string;
  better: 'max' | 'min';
  format: (val: number) => string;
}[] = [
  {
    key: 'antutuV10',
    label: 'AnTuTu v10',
    description: 'Composite CPU, GPU, memory, and UX system throughput.',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'geekbenchMulti',
    label: 'Geekbench 6 Multi',
    description: 'Cross-platform multi-core compute performance.',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'geekbenchSingle',
    label: 'Geekbench 6 Single',
    description: 'Peak single-thread responsiveness and burst clock throughput.',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'gpu3dMarkWildLifeExtreme',
    label: '3DMark Wild Life Ex',
    description: '4K off-screen Vulkan/Metal GPU shader stress score.',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'activeUseHours',
    label: 'Battery Active Use',
    description: 'Weighted browsing, video, call, and gaming endurance at 200 nits.',
    better: 'max',
    format: (v) => `${v.toFixed(1)} hrs`,
  },
  {
    key: 'peakNitsMeasured',
    label: 'Display Peak Nits',
    description: 'Measured HDR / Auto-brightness luminance in direct sunlight simulation.',
    better: 'max',
    format: (v) => `${v.toLocaleString()} nits`,
  },
  {
    key: 'chargeZeroToHundredMin',
    label: '0–100% Charge Time',
    description: 'Full wall-to-battery charge duration using official PD/proprietary brick.',
    better: 'min',
    format: (v) => `${v} min`,
  },
];

export const BenchmarksView: React.FC<BenchmarksViewProps> = ({
  phones,
  compareIds,
  onToggleCompare,
  onSelectPhone,
}) => {
  const [selectedMetric, setSelectedMetric] =
    useState<LeaderboardMetricKey>('antutuV10');

  const metricInfo =
    METRICS.find((m) => m.key === selectedMetric) ?? METRICS[0];

  const rankedPhones = useMemo(() => {
    return [...phones].sort((a, b) => {
      const va = a.metrics[selectedMetric as keyof PhoneMetrics] as number;
      const vb = b.metrics[selectedMetric as keyof PhoneMetrics] as number;
      return metricInfo.better === 'min' ? va - vb : vb - va;
    });
  }, [phones, selectedMetric, metricInfo.better]);

  const maxVal = Math.max(
    ...rankedPhones.map(
      (p) => p.metrics[selectedMetric as keyof PhoneMetrics] as number
    )
  );
  const minVal = Math.min(
    ...rankedPhones.map(
      (p) => p.metrics[selectedMetric as keyof PhoneMetrics] as number
    )
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Hardware Lab Benchmarks
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Compare measured silicon throughput, display luminance, charging curves, and battery
          endurance across all tested smartphones.
        </p>
      </div>

      {/* Metric Switcher */}
      <div className="mb-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        {METRICS.map((m) => {
          const active = m.key === selectedMetric;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setSelectedMetric(m.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-700 text-white dark:bg-blue-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Leaderboard Panel */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {metricInfo.label} Rankings
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metricInfo.description}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="w-14 px-5 py-3">Rank</th>
                <th className="px-4 py-3">Device & Silicon</th>
                <th className="w-72 px-4 py-3">Relative Scale</th>
                <th className="px-4 py-3 text-right">{metricInfo.label}</th>
                <th className="px-4 py-3 text-right">MSRP</th>
                <th className="w-36 px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rankedPhones.map((phone, idx) => {
                const rawVal = phone.metrics[
                  selectedMetric as keyof PhoneMetrics
                ] as number;
                const barPct =
                  metricInfo.better === 'min'
                    ? maxVal > 0
                      ? Math.max(15, (minVal / rawVal) * 100)
                      : 0
                    : maxVal > 0
                      ? Math.max(12, (rawVal / maxVal) * 100)
                      : 0;
                const isSelected = compareIds.includes(phone.id);

                return (
                  <tr
                    key={phone.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-mono tabular-nums text-xs font-bold text-slate-500 dark:text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectPhone(phone.id)}
                        className="inline-flex items-center gap-1 font-display text-sm font-bold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        <span>
                          {phone.brand} {phone.model}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {phone.chipsetShort} · {phone.metrics.ramGb} GB RAM
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            idx === 0
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-blue-600/80 dark:bg-blue-500/80'
                          }`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100">
                      {metricInfo.format(rawVal)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
                      ${phone.metrics.priceUsd.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={!isSelected && compareIds.length >= 3}
                        onClick={() => onToggleCompare(phone.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-blue-700 text-white dark:bg-blue-600'
                            : compareIds.length >= 3
                              ? 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Compare</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
