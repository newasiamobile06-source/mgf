import React, { useState, useMemo } from 'react';
import {
  X,
  ArrowUpRight,
  Sliders,
  Plus,
  RotateCcw,
  ArrowLeftRight,
  Trophy,
} from 'lucide-react';
import type { Phone, PhoneMetrics, SpecCategory } from '../types/phone';
import { PhoneVisual } from './PhoneVisual';
import { SizeComparator } from './SizeComparator';

interface CompareViewProps {
  allPhones: Phone[];
  compareIds: string[];
  onSetCompareIds: (ids: string[]) => void;
  onSelectPhone: (id: string) => void;
  onBrowseDirectory: () => void;
}

const BENCHMARK_BARS: {
  key: keyof PhoneMetrics;
  label: string;
  unit: string;
  better: 'max' | 'min';
  format: (v: number) => string;
}[] = [
  {
    key: 'antutuV10',
    label: 'AnTuTu v10 Total',
    unit: 'pts',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'geekbenchMulti',
    label: 'Geekbench 6 Multi-Core',
    unit: 'pts',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'gpu3dMarkWildLifeExtreme',
    label: '3DMark Wild Life Extreme',
    unit: 'pts',
    better: 'max',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'activeUseHours',
    label: 'Active Battery Endurance',
    unit: 'hrs',
    better: 'max',
    format: (v) => `${v.toFixed(1)} hrs`,
  },
  {
    key: 'peakNitsMeasured',
    label: 'Measured Peak Luminance',
    unit: 'nits',
    better: 'max',
    format: (v) => `${v.toLocaleString()} nits`,
  },
  {
    key: 'chargeZeroToHundredMin',
    label: '0–100% Wired Charge Time',
    unit: 'min',
    better: 'min',
    format: (v) => `${v} min`,
  },
];

export const CompareView: React.FC<CompareViewProps> = ({
  allPhones,
  compareIds,
  onSetCompareIds,
  onSelectPhone,
  onBrowseDirectory,
}) => {
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [highlightLeaders, setHighlightLeaders] = useState(true);

  const selectedPhones = useMemo(
    () =>
      compareIds
        .map((id) => allPhones.find((p) => p.id === id))
        .filter((p): p is Phone => Boolean(p)),
    [compareIds, allPhones]
  );

  // Build unified category + row schema across selected phones
  const unifiedCategories = useMemo(() => {
    if (selectedPhones.length === 0) return [];
    const templateCategories = selectedPhones[0].specs;

    return templateCategories
      .map((cat) => {
        // Collect all unique row labels across all selected phones for this category
        const labelOrder: string[] = [];
        const metaByLabel = new Map<
          string,
          { metricKey?: keyof PhoneMetrics; better?: 'max' | 'min' }
        >();

        selectedPhones.forEach((phone) => {
          const matchedCat = phone.specs.find((c) => c.id === cat.id);
          matchedCat?.rows.forEach((row) => {
            if (!labelOrder.includes(row.label)) {
              labelOrder.push(row.label);
            }
            if (row.metricKey && !metaByLabel.has(row.label)) {
              metaByLabel.set(row.label, {
                metricKey: row.metricKey,
                better: row.better,
              });
            }
          });
        });

        const rows = labelOrder
          .map((label) => {
            const values = selectedPhones.map((phone) => {
              const matchedCat = phone.specs.find((c) => c.id === cat.id);
              return matchedCat?.rows.find((r) => r.label === label)?.value ?? '—';
            });

            const uniqueCount = new Set(values).size;
            const meta = metaByLabel.get(label);

            let bestIndices: number[] = [];
            if (meta?.metricKey && selectedPhones.length > 1) {
              const nums = selectedPhones.map((p) => p.metrics[meta.metricKey!] as number);
              const distinct = new Set(nums).size;
              if (distinct > 1) {
                const target =
                  meta.better === 'min' ? Math.min(...nums) : Math.max(...nums);
                bestIndices = nums
                  .map((n, idx) => (n === target ? idx : -1))
                  .filter((idx) => idx !== -1);
              }
            }

            return {
              label,
              values,
              differs: uniqueCount > 1,
              bestIndices,
            };
          })
          .filter((row) => (!differencesOnly ? true : row.differs));

        return {
          id: cat.id as SpecCategory['id'],
          title: cat.title,
          rows,
        };
      })
      .filter((cat) => cat.rows.length > 0);
  }, [selectedPhones, differencesOnly]);

  const handleSlotChange = (slotIdx: number, nextId: string) => {
    if (!nextId) return;
    const next = [...compareIds];
    if (slotIdx < next.length) {
      next[slotIdx] = nextId;
    } else {
      next.push(nextId);
    }
    // Deduplicate while preserving order
    onSetCompareIds(Array.from(new Set(next)).slice(0, 3));
  };

  const handleRemoveSlot = (id: string) => {
    onSetCompareIds(compareIds.filter((c) => c !== id));
  };

  const handleSwapFirstTwo = () => {
    if (compareIds.length < 2) return;
    const next = [...compareIds];
    [next[0], next[1]] = [next[1], next[0]];
    onSetCompareIds(next);
  };

  if (selectedPhones.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            Side-by-Side Device Comparison
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
            Select up to three smartphones from the directory or pick a curated flagship matchup
            below to compare full hardware specifications, lab benchmarks, and physical dimensions.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onSetCompareIds([
                  'samsung-galaxy-s26-ultra',
                  'apple-iphone-17-pro-max',
                  'google-pixel-10-pro-xl',
                ])
              }
              className="rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Load Ultra Flagship Trio
            </button>
            <button
              type="button"
              onClick={() =>
                onSetCompareIds(['xiaomi-15-ultra', 'vivo-x200-pro', 'oneplus-13'])
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Load Camera & Battery Trio
            </button>
            <button
              type="button"
              onClick={onBrowseDirectory}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Browse Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      {/* Header & Controls */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Device Specification Comparison
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Compare up to 3 smartphones row-by-row with automatic difference isolation, lab benchmark
            bars, and 1:1 millimeter size overlay.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedPhones.length >= 2 && (
            <button
              type="button"
              onClick={handleSwapFirstTwo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Swap 1 & 2</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setDifferencesOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              differencesOnly
                ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Differences Only</span>
          </button>

          <button
            type="button"
            onClick={() => setHighlightLeaders((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              highlightLeaders
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Highlight Leaders</span>
          </button>

          <button
            type="button"
            onClick={() => onSetCompareIds([])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Device Selector Slots (3 Columns) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((slotIdx) => {
          const phone = selectedPhones[slotIdx];
          const availableChoices = allPhones.filter(
            (candidate) =>
              candidate.id === phone?.id || !compareIds.includes(candidate.id)
          );

          if (!phone) {
            return (
              <div
                key={`empty-${slotIdx}`}
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-900/50"
              >
                <Plus className="h-6 w-6 text-slate-400" aria-hidden="true" />
                <div className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Add Device {slotIdx + 1}
                </div>
                <select
                  value=""
                  onChange={(e) => handleSlotChange(slotIdx, e.target.value)}
                  aria-label={`Select phone for comparison slot ${slotIdx + 1}`}
                  className="mt-3 w-full max-w-[220px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="" disabled>
                    Choose smartphone...
                  </option>
                  {availableChoices.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} {p.model} (${p.metrics.priceUsd})
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          return (
            <div
              key={phone.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
                <select
                  value={phone.id}
                  onChange={(e) => handleSlotChange(slotIdx, e.target.value)}
                  aria-label={`Change phone in slot ${slotIdx + 1}`}
                  className="min-w-0 flex-1 truncate bg-transparent text-xs font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
                >
                  {availableChoices.map((p) => (
                    <option key={p.id} value={p.id} className="dark:bg-slate-900">
                      {p.brand} {p.model}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleRemoveSlot(phone.id)}
                  aria-label={`Remove ${phone.model} from comparison`}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-12 items-center gap-3 p-4">
                <div className="col-span-5 aspect-square overflow-hidden rounded-lg">
                  <PhoneVisual phone={phone} className="h-full w-full rounded-lg" />
                </div>
                <div className="col-span-7 min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {phone.brand} · {phone.metrics.releaseYear}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPhone(phone.id)}
                    className="mt-0.5 flex items-center gap-1 text-left font-display text-sm font-bold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                  >
                    <span className="truncate">{phone.model}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ${phone.metrics.priceUsd.toLocaleString()}
                  </div>
                  <div className="mt-2 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="truncate">{phone.chipsetShort}</div>
                    <div className="font-mono tabular-nums">
                      {phone.metrics.screenInches}" · {phone.metrics.batteryMah} mAh ·{' '}
                      {phone.metrics.weightG}g
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Lab Benchmark Horizontal Bar Matrix */}
      {selectedPhones.length > 1 && (
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Quantitative Lab Comparison
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Relative bar lengths normalized per category. Lower time is better for wired
              charging.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {BENCHMARK_BARS.map((metric) => {
              const vals = selectedPhones.map((p) => p.metrics[metric.key] as number);
              const maxVal = Math.max(...vals);
              const bestVal =
                metric.better === 'min' ? Math.min(...vals) : Math.max(...vals);

              return (
                <div key={metric.key} className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {metric.label}
                  </div>
                  {selectedPhones.map((p, idx) => {
                    const val = vals[idx];
                    const widthPct = maxVal > 0 ? Math.max(10, (val / maxVal) * 100) : 0;
                    const isBest = val === bestVal && new Set(vals).size > 1;
                    return (
                      <div key={p.id} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                            {p.model}
                          </span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              isBest
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {metric.format(val)}
                            {isBest ? ' (Best)' : ''}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isBest
                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                : 'bg-blue-600/80 dark:bg-blue-500/75'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* True-Scale Size Comparator */}
      <section className="mt-8">
        <SizeComparator phones={selectedPhones} />
      </section>

      {/* Side-by-Side Full Specification Matrix */}
      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/50">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Full Specification Matrix ({differencesOnly ? 'Differences Only' : 'All Specifications'})
          </h2>
        </div>

        {unifiedCategories.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            All rows match across your selected devices. Turn off "Differences Only" to view every
            specification.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <th className="w-44 px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Specification
                  </th>
                  {selectedPhones.map((p) => (
                    <th
                      key={p.id}
                      className="px-4 py-3 text-xs font-bold text-slate-900 dark:text-slate-100"
                    >
                      {p.brand} {p.model}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {unifiedCategories.map((cat) => (
                  <React.Fragment key={cat.id}>
                    <tr className="bg-slate-50/90 dark:bg-slate-800/50">
                      <td
                        colSpan={selectedPhones.length + 1}
                        className="px-5 py-2 font-display text-[11px] font-bold tracking-wider text-blue-800 uppercase dark:text-blue-400"
                      >
                        {cat.title}
                      </td>
                    </tr>
                    {cat.rows.map((row) => (
                      <tr
                        key={`${cat.id}-${row.label}`}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-3 align-top text-xs font-semibold text-slate-600 dark:text-slate-400">
                          {row.label}
                        </td>
                        {row.values.map((val, idx) => {
                          const isLeader =
                            highlightLeaders && row.bestIndices.includes(idx);
                          return (
                            <td
                              key={`${cat.id}-${row.label}-${idx}`}
                              className={`px-4 py-3 align-top text-xs leading-relaxed ${
                                isLeader
                                  ? 'bg-emerald-50/60 font-medium text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <div>{val}</div>
                              {isLeader && (
                                <div className="mt-1 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
                                  Category Leader
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
