import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Check,
  Plus,
  Printer,
  Search,
  GitCompareArrows,
  ArrowUpRight,
} from 'lucide-react';
import type { Phone } from '../types/phone';
import { PhoneVisual } from './PhoneVisual';
import { SizeComparator } from './SizeComparator';

interface SpecSheetViewProps {
  phone: Phone;
  allPhones: Phone[];
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onBack: () => void;
  onSelectPhone: (id: string) => void;
  onCompareWith: (targetId: string) => void;
}

export const SpecSheetView: React.FC<SpecSheetViewProps> = ({
  phone,
  allPhones,
  compareIds,
  onToggleCompare,
  onBack,
  onSelectPhone,
  onCompareWith,
}) => {
  const [colorwayIndex, setColorwayIndex] = useState(0);
  const [specFilter, setSpecFilter] = useState('');
  const [sizeRivalId, setSizeRivalId] = useState<string>(() => {
    const fallback = allPhones.find((p) => p.id !== phone.id);
    return fallback ? fallback.id : phone.id;
  });

  // Reset colorway & rival when switching phones
  const activeColorway = phone.colorways[colorwayIndex] ?? phone.colorways[0];
  const isSelected = compareIds.includes(phone.id);

  const rivals = useMemo(
    () =>
      allPhones
        .filter((p) => p.id !== phone.id)
        .sort(
          (a, b) =>
            Math.abs(a.metrics.priceUsd - phone.metrics.priceUsd) -
            Math.abs(b.metrics.priceUsd - phone.metrics.priceUsd)
        )
        .slice(0, 3),
    [allPhones, phone]
  );

  const sizeRival = allPhones.find((p) => p.id === sizeRivalId) ?? rivals[0] ?? phone;

  const filteredCategories = useMemo(() => {
    const q = specFilter.trim().toLowerCase();
    if (!q) return phone.specs;
    return phone.specs
      .map((cat) => ({
        ...cat,
        rows: cat.rows.filter(
          (r) =>
            cat.title.toLowerCase().includes(q) ||
            r.label.toLowerCase().includes(q) ||
            r.value.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.rows.length > 0);
  }, [phone.specs, specFilter]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      {/* Top Breadcrumb & Actions */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Directory</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{phone.brand}</span>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">{phone.model}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <span>Compare with</span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) onCompareWith(e.target.value);
              }}
              aria-label="Compare with another phone"
              className="bg-transparent font-semibold text-blue-700 focus:outline-none dark:text-blue-400"
            >
              <option value="" disabled>
                Choose device...
              </option>
              {allPhones
                .filter((p) => p.id !== phone.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} {p.model}
                  </option>
                ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => onToggleCompare(phone.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSelected
                ? 'bg-blue-700 text-white dark:bg-blue-600'
                : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isSelected ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>In Compare Tray</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add to Compare</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Hero Hardware Overview */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Left Visual & Colorway Picker */}
          <div className="flex flex-col justify-between border-b border-slate-100 bg-slate-50/70 p-6 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="aspect-square w-full overflow-hidden rounded-lg">
              <PhoneVisual
                phone={phone}
                colorwayIndex={colorwayIndex}
                className="h-full w-full rounded-lg"
              />
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Finish</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {activeColorway?.name}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {phone.colorways.map((cw, idx) => (
                  <button
                    key={cw.name}
                    type="button"
                    onClick={() => setColorwayIndex(idx)}
                    title={cw.name}
                    aria-label={`Select ${cw.name} finish`}
                    className={`h-7 w-7 rounded-full border-2 transition-transform ${
                      colorwayIndex === idx
                        ? 'scale-110 border-blue-700 ring-2 ring-blue-600/25 dark:border-blue-400'
                        : 'border-white shadow-xs hover:scale-105 dark:border-slate-700'
                    }`}
                    style={{ backgroundColor: cw.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Summary & 6-Tile Key Specs */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{phone.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{phone.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Released {phone.metrics.releaseYear}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  MSRP ${phone.metrics.priceUsd.toLocaleString()}
                </span>
              </div>

              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {phone.brand} {phone.model}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {phone.editorialSummary}
              </p>

              {/* 6-Tile Quick Hardware Highlights */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-5 sm:grid-cols-3 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Display</dt>
                  <dd className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.metrics.screenInches}" · {phone.metrics.refreshRateHz}Hz
                  </dd>
                  <dd className="text-xs text-slate-500 dark:text-slate-400">
                    {phone.metrics.peakNitsMeasured} nits peak · {phone.metrics.ppi} ppi
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Platform & RAM</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.chipsetShort}
                  </dd>
                  <dd className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {phone.metrics.ramGb} GB RAM · {phone.metrics.storageBaseGb} GB base
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Camera System</dt>
                  <dd className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.metrics.mainCameraMp} MP Sensor
                  </dd>
                  <dd className="text-xs text-slate-500 dark:text-slate-400">
                    {phone.cameraShort}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Battery & Charge</dt>
                  <dd className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.metrics.batteryMah.toLocaleString()} mAh
                  </dd>
                  <dd className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {phone.metrics.wiredWatts}W wired ({phone.metrics.chargeZeroToHundredMin}m 0–100%)
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Body & Weight</dt>
                  <dd className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.metrics.weightG} g · {phone.metrics.thicknessMm} mm
                  </dd>
                  <dd className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {phone.metrics.heightMm} × {phone.metrics.widthMm} mm
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Operating System</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {phone.osShort}
                  </dd>
                  <dd className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {phone.metrics.activeUseHours}h active lab runtime
                  </dd>
                </div>
              </dl>
            </div>

            {/* Strengths & Trade-offs */}
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Measured Strengths
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {phone.pros.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400" aria-hidden="true">
                        +
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Notable Trade-Offs
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {phone.cons.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400" aria-hidden="true">
                        −
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Spec Table Search & Section Anchor Navigation */}
      <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {phone.specs.map((cat) => (
            <a
              key={cat.id}
              href={`#spec-${cat.id}`}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 whitespace-nowrap shrink-0 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {cat.title}
            </a>
          ))}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            placeholder="Filter spec rows..."
            aria-label="Filter specification rows"
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Categorized Full Specification Sheet */}
      <section className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filteredCategories.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No specification rows matched "{specFilter}".
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                id={`spec-${cat.id}`}
                className="grid grid-cols-1 md:grid-cols-12"
              >
                <div className="bg-slate-50/80 px-5 py-3.5 md:col-span-3 md:border-r md:border-slate-100 dark:bg-slate-800/40 dark:md:border-slate-800">
                  <h2 className="font-display text-xs font-bold tracking-wide text-blue-800 uppercase dark:text-blue-400">
                    {cat.title}
                  </h2>
                </div>
                <div className="divide-y divide-slate-100 md:col-span-9 dark:divide-slate-800/80">
                  {cat.rows.map((row) => (
                    <div
                      key={`${cat.id}-${row.label}`}
                      className="grid grid-cols-1 gap-1 px-5 py-3 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="text-xs font-semibold text-slate-600 sm:col-span-3 dark:text-slate-400">
                        {row.label}
                      </div>
                      <div className="text-xs leading-relaxed text-slate-900 sm:col-span-9 dark:text-slate-100">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lab Test Benchmarks Grid */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Independent Lab Measurements
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Standardized synthetic and endurance figures recorded under calibrated 200-nit screen
            luminance and ambient thermal conditions.
          </p>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">Geekbench 6 Single</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {phone.metrics.geekbenchSingle.toLocaleString()}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">Geekbench 6 Multi</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {phone.metrics.geekbenchMulti.toLocaleString()}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">AnTuTu v10</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {(phone.metrics.antutuV10 / 1_000_000).toFixed(2)}M
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">3DMark Wild Life Ex</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {phone.metrics.gpu3dMarkWildLifeExtreme.toLocaleString()}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">Active Use Battery</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {phone.metrics.activeUseHours}h
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">Peak Luminance</dt>
            <dd className="mt-1 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
              {phone.metrics.peakNitsMeasured.toLocaleString()} nits
            </dd>
          </div>
        </dl>
      </section>

      {/* Interactive 1:1 Size Comparator against a Rival */}
      <section className="no-print mt-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Compare Physical Footprint
          </h2>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>Overlay against:</span>
            <select
              value={sizeRival.id}
              onChange={(e) => setSizeRivalId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {allPhones
                .filter((p) => p.id !== phone.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} {p.model}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <SizeComparator phones={[phone, sizeRival]} />
      </section>

      {/* Closest Price/Class Rivals */}
      <section className="no-print mt-10">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          Direct Class Alternatives
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {rivals.map((rival) => (
            <div
              key={rival.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {rival.brand} · <span className="font-mono tabular-nums">${rival.metrics.priceUsd}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPhone(rival.id)}
                  className="mt-0.5 flex items-center gap-1 truncate font-display text-sm font-bold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                >
                  <span className="truncate">{rival.model}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
                <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                  {rival.metrics.screenInches}" · {rival.metrics.batteryMah} mAh
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCompareWith(rival.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-slate-800"
              >
                <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compare</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
