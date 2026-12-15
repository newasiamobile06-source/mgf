import React from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Plus,
  Check,
  RotateCcw,
  Sun,
  Moon,
  ArrowLeftRight,
} from 'lucide-react';
import type {
  BrandName,
  ChipsetVendor,
  FinderFilters,
  Phone,
  PhoneFlags,
  SortKey,
} from '../types/phone';
import { PhoneVisual } from './PhoneVisual';

interface DirectoryViewProps {
  phones: Phone[];
  allPhonesCount: number;
  featuredPhone: Phone;
  filters: FinderFilters;
  onChangeFilters: (next: FinderFilters) => void;
  onResetFilters: () => void;
  sortBy: SortKey;
  onChangeSort: (next: SortKey) => void;
  finderExpanded: boolean;
  onToggleFinder: () => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onSelectPhone: (id: string) => void;
  onQuickComparePair: (ids: [string, string]) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const BRANDS: (BrandName | 'All')[] = [
  'All',
  'Apple',
  'Samsung',
  'Google',
  'Xiaomi',
  'OnePlus',
  'Vivo',
  'Asus',
  'Sony',
  'Nothing',
  'Motorola',
];

const FLAG_OPTIONS: { key: keyof PhoneFlags; label: string }[] = [
  { key: 'hasPeriscopeTelephoto', label: 'Periscope Zoom' },
  { key: 'hasIp68Or69', label: 'IP68 / IP69' },
  { key: 'hasWirelessCharging', label: 'Wireless Charge' },
  { key: 'hasAudioJack', label: '3.5mm Audio Jack' },
  { key: 'hasMicroSd', label: 'microSDXC Slot' },
  { key: 'isFoldable', label: 'Foldable Display' },
  { key: 'hasStylus', label: 'Integrated Stylus' },
  { key: 'hasUwb', label: 'UWB Support' },
];

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  phones,
  allPhonesCount,
  featuredPhone,
  filters,
  onChangeFilters,
  onResetFilters,
  sortBy,
  onChangeSort,
  finderExpanded,
  onToggleFinder,
  compareIds,
  onToggleCompare,
  onSelectPhone,
  onQuickComparePair,
  darkMode,
  onToggleDarkMode,
}) => {
  const activeFilterCount =
    (filters.brand !== 'All' ? 1 : 0) +
    (filters.category !== 'All' ? 1 : 0) +
    (filters.chipsetVendor !== 'All' ? 1 : 0) +
    (filters.maxPrice < 2000 ? 1 : 0) +
    (filters.minScreenInches > 0 ? 1 : 0) +
    (filters.minRefreshRate > 60 ? 1 : 0) +
    (filters.minBatteryMah > 0 ? 1 : 0) +
    (filters.minRamGb > 0 ? 1 : 0) +
    filters.requiredFlags.length;

  const toggleFlag = (flag: keyof PhoneFlags) => {
    const exists = filters.requiredFlags.includes(flag);
    onChangeFilters({
      ...filters,
      requiredFlags: exists
        ? filters.requiredFlags.filter((f) => f !== flag)
        : [...filters.requiredFlags, flag],
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      {/* Hero Showcase Split + 4-column Quick Matchup Strip below */}
      {!finderExpanded && filters.query === '' && filters.brand === 'All' && (
        <section className="mb-10">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  Hardware Specification Encyclopedia · Lab Tested 2024–2026
                </p>
                <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                  Every smartphone specification, measured lab benchmark, and 1:1 size comparison.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Inspect full GSMArena-depth hardware sheets, filter across displays, camera optics,
                  silicon-carbon batteries, and compare up to three devices side-by-side at true
                  millimeter scale.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPhone(featuredPhone.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <span>Inspect {featuredPhone.model}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onToggleFinder}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Open Phone Finder</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid h-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-12">
                <div className="relative min-h-[240px] lg:col-span-7 lg:h-full">
                  <PhoneVisual
                    phone={featuredPhone}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-col justify-between border-t border-slate-100 p-5 sm:border-t-0 sm:border-l lg:col-span-5 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Featured Review · {featuredPhone.metrics.releaseYear}
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                      {featuredPhone.brand} {featuredPhone.model}
                    </h2>
                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                        <dt className="text-slate-500 dark:text-slate-400">Display</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {featuredPhone.metrics.screenInches}" · {featuredPhone.metrics.peakNitsMeasured} nits
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                        <dt className="text-slate-500 dark:text-slate-400">Silicon</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {featuredPhone.metrics.ramGb} GB RAM
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                        <dt className="text-slate-500 dark:text-slate-400">Battery</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {featuredPhone.metrics.batteryMah.toLocaleString()} mAh
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">Active Use</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {featuredPhone.metrics.activeUseHours} hrs
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between dark:border-slate-800">
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                      ${featuredPhone.metrics.priceUsd.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(featuredPhone.id)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400"
                    >
                      {compareIds.includes(featuredPhone.id) ? 'In Compare' : '+ Compare'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quick Popular Matchups Strip */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Ultra Flagships',
                sub: 'Galaxy S26 Ultra vs iPhone 17 Pro Max',
                pair: ['samsung-galaxy-s26-ultra', 'apple-iphone-17-pro-max'] as [string, string],
              },
              {
                label: '200MP Camera Duel',
                sub: 'Xiaomi 15 Ultra vs Vivo X200 Pro',
                pair: ['xiaomi-15-ultra', 'vivo-x200-pro'] as [string, string],
              },
              {
                label: 'Compact Powerhouses',
                sub: 'iPhone 17 vs Galaxy S25',
                pair: ['apple-iphone-17', 'samsung-galaxy-s25'] as [string, string],
              },
              {
                label: 'Value Endurance',
                sub: 'OnePlus 13 vs OnePlus 13R',
                pair: ['oneplus-13', 'oneplus-13r'] as [string, string],
              },
            ].map((matchup) => (
              <button
                key={matchup.label}
                type="button"
                onClick={() => onQuickComparePair(matchup.pair)}
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700 dark:hover:bg-slate-800/80"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {matchup.label}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {matchup.sub}
                  </div>
                </div>
                <ArrowLeftRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-400"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Workspace Toolbar: Search, Finder Toggle, Sort, Theme Switch */}
      <section aria-label="Catalog search and filters" className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              placeholder="Search model, chipset, camera sensor (e.g. Snapdragon, 200MP, microSD)..."
              aria-label="Search smartphones"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleFinder}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                finderExpanded || activeFilterCount > 0
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phone Finder</span>
              {activeFilterCount > 0 && (
                <span className="font-mono tabular-nums">({activeFilterCount})</span>
              )}
            </button>

            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <span className="whitespace-nowrap">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => onChangeSort(e.target.value as SortKey)}
                aria-label="Sort phones"
                className="bg-transparent font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
              >
                <option value="latest">Latest Release</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="battery-hours">Battery Endurance</option>
                <option value="antutu">AnTuTu Score</option>
                <option value="brightness">Peak Brightness</option>
                <option value="weight-asc">Lightest Weight</option>
              </select>
            </label>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Brand Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {BRANDS.map((brand) => {
            const active = filters.brand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onChangeFilters({ ...filters, brand })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>

        {/* Expandable Phone Finder Matrix */}
        {finderExpanded && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Phone Finder Parametric Filter
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Narrow {allPhonesCount} devices by hardware specifications, display refresh rate,
                  chipset vendor, and physical ports.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset All</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Form / Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      category: e.target.value as FinderFilters['category'],
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="All">All Categories</option>
                  <option value="Flagship">Flagship</option>
                  <option value="Camera Flagship">Camera Flagship</option>
                  <option value="Compact Flagship">Compact Flagship</option>
                  <option value="Foldable">Foldable</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Upper Midrange">Upper Midrange</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Silicon Vendor
                </label>
                <select
                  value={filters.chipsetVendor}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      chipsetVendor: e.target.value as ChipsetVendor | 'All',
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="All">All Chipsets</option>
                  <option value="Apple">Apple Silicon</option>
                  <option value="Qualcomm">Qualcomm Snapdragon</option>
                  <option value="MediaTek">MediaTek Dimensity</option>
                  <option value="Google">Google Tensor</option>
                  <option value="Samsung">Samsung Exynos</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Max Price</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {filters.maxPrice >= 2000 ? 'Any' : `$${filters.maxPrice}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={2000}
                  step={100}
                  value={filters.maxPrice}
                  onChange={(e) =>
                    onChangeFilters({ ...filters, maxPrice: Number(e.target.value) })
                  }
                  className="mt-3 w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Min Battery Capacity</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {filters.minBatteryMah === 0 ? 'Any' : `${filters.minBatteryMah} mAh`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6000}
                  step={500}
                  value={filters.minBatteryMah}
                  onChange={(e) =>
                    onChangeFilters({ ...filters, minBatteryMah: Number(e.target.value) })
                  }
                  className="mt-3 w-full accent-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Minimum RAM
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {[0, 8, 12, 16].map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => onChangeFilters({ ...filters, minRamGb: ram })}
                      className={`rounded-md py-1 text-xs font-mono tabular-nums font-medium transition-colors ${
                        filters.minRamGb === ram
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {ram === 0 ? 'Any' : `${ram}G`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Min Refresh Rate
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {[60, 120, 165].map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => onChangeFilters({ ...filters, minRefreshRate: hz })}
                      className={`rounded-md py-1 text-xs font-mono tabular-nums font-medium transition-colors ${
                        filters.minRefreshRate === hz
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {hz === 60 ? 'Any' : `${hz}Hz+`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Hardware Features
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {FLAG_OPTIONS.map((opt) => {
                    const checked = filters.requiredFlags.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => toggleFlag(opt.key)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          checked
                            ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Results Count Header */}
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{phones.length}</strong> of{' '}
          <span className="font-mono tabular-nums">{allPhonesCount}</span> smartphones
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="font-medium text-blue-700 hover:underline dark:text-blue-400"
          >
            Clear active filters
          </button>
        )}
      </div>

      {/* Catalog Grid or Empty State */}
      {phones.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No devices match your current hardware constraints
          </p>
          <p className="mt-1.5 max-w-md text-xs text-slate-500 dark:text-slate-400">
            Try widening your maximum price ceiling, lowering the battery threshold, or clearing
            required ports like 3.5mm jack or microSDXC.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {phones.map((phone) => {
            const isSelected = compareIds.includes(phone.id);
            const compareFull = compareIds.length >= 3 && !isSelected;

            return (
              <article
                key={phone.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                {/* Device Visual (65% height proportion) */}
                <button
                  type="button"
                  onClick={() => onSelectPhone(phone.id)}
                  className="relative aspect-[4/3] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <PhoneVisual
                    phone={phone}
                    className="h-full w-full group-hover:[&_img]:scale-[1.03]"
                  />
                </button>

                {/* Unboxed Metadata & Specs */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{phone.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phone.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{phone.metrics.releaseYear}</span>
                    </div>

                    <div className="mt-1 flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectPhone(phone.id)}
                        className="text-left font-display text-base font-bold text-slate-900 transition-colors hover:text-blue-700 dark:text-slate-50 dark:hover:text-blue-400"
                      >
                        {phone.model}
                      </button>
                      <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0 dark:text-slate-100">
                        ${phone.metrics.priceUsd.toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {phone.tagline}
                    </p>

                    <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <div>
                        <dt className="text-[11px] text-slate-400 dark:text-slate-500">Display</dt>
                        <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                          {phone.metrics.screenInches}" {phone.metrics.refreshRateHz}Hz
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-400 dark:text-slate-500">Battery</dt>
                        <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                          {phone.metrics.batteryMah.toLocaleString()} mAh
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-400 dark:text-slate-500">Endurance</dt>
                        <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                          {phone.metrics.activeUseHours}h
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onSelectPhone(phone.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      <span>Full Specs</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      disabled={compareFull}
                      onClick={() => onToggleCompare(phone.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-blue-700 text-white dark:bg-blue-600'
                          : compareFull
                            ? 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Compare</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
