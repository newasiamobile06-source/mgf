/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { PHONES } from './data/phones';
import type { FinderFilters, SortKey } from './types/phone';
import { TopBar, type AppView } from './components/TopBar';
import { DirectoryView } from './components/DirectoryView';
import { SpecSheetView } from './components/SpecSheetView';
import { CompareView } from './components/CompareView';
import { BenchmarksView } from './components/BenchmarksView';

const DEFAULT_FILTERS: FinderFilters = {
  query: '',
  brand: 'All',
  category: 'All',
  chipsetVendor: 'All',
  minYear: 2024,
  maxPrice: 2000,
  minScreenInches: 0,
  minRefreshRate: 60,
  minBatteryMah: 0,
  minRamGb: 0,
  requiredFlags: [],
};

const DEFAULT_COMPARE_IDS = [
  'samsung-galaxy-s26-ultra',
  'apple-iphone-17-pro-max',
];

export function App() {
  const [activeView, setActiveView] = useState<AppView>('directory');
  const [selectedPhoneId, setSelectedPhoneId] = useState<string>(PHONES[1].id);
  const [finderExpanded, setFinderExpanded] = useState(false);
  const [filters, setFilters] = useState<FinderFilters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortKey>('latest');

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('specatlas_compare_ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => PHONES.some((p) => p.id === id)).slice(0, 3);
        }
      }
    } catch {
      // Ignore storage read failure
    }
    return DEFAULT_COMPARE_IDS;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('specatlas_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('specatlas_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage write failure
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('specatlas_compare_ids', JSON.stringify(compareIds));
    } catch {
      // Ignore storage write failure
    }
  }, [compareIds]);

  const filteredPhones = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const matched = PHONES.filter((phone) => {
      if (filters.brand !== 'All' && phone.brand !== filters.brand) return false;
      if (filters.category !== 'All' && phone.category !== filters.category) return false;
      if (
        filters.chipsetVendor !== 'All' &&
        phone.chipsetVendor !== filters.chipsetVendor
      ) {
        return false;
      }
      if (phone.metrics.priceUsd > filters.maxPrice) return false;
      if (phone.metrics.screenInches < filters.minScreenInches) return false;
      if (phone.metrics.refreshRateHz < filters.minRefreshRate) return false;
      if (phone.metrics.batteryMah < filters.minBatteryMah) return false;
      if (phone.metrics.ramGb < filters.minRamGb) return false;

      for (const flag of filters.requiredFlags) {
        if (!phone.flags[flag]) return false;
      }

      if (q) {
        const haystack = [
          phone.brand,
          phone.model,
          phone.tagline,
          phone.chipsetShort,
          phone.cameraShort,
          phone.displayShort,
          ...phone.specs.flatMap((cat) =>
            cat.rows.map((row) => `${row.label} ${row.value}`)
          ),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.metrics.priceUsd - b.metrics.priceUsd;
        case 'price-desc':
          return b.metrics.priceUsd - a.metrics.priceUsd;
        case 'battery-hours':
          return b.metrics.activeUseHours - a.metrics.activeUseHours;
        case 'antutu':
          return b.metrics.antutuV10 - a.metrics.antutuV10;
        case 'brightness':
          return b.metrics.peakNitsMeasured - a.metrics.peakNitsMeasured;
        case 'weight-asc':
          return a.metrics.weightG - b.metrics.weightG;
        case 'latest':
        default:
          return b.metrics.releaseYear - a.metrics.releaseYear;
      }
    });
  }, [filters, sortBy]);

  const handleNavigate = (view: AppView) => {
    if (view === 'finder') {
      setFinderExpanded(true);
      setActiveView('directory');
    } else {
      if (view === 'directory') {
        setFinderExpanded(false);
      }
      setActiveView(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPhone = (id: string) => {
    setSelectedPhoneId(id);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCompareWith = (targetId: string) => {
    setCompareIds([selectedPhoneId, targetId]);
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickComparePair = (pair: [string, string]) => {
    setCompareIds(pair);
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedPhone =
    PHONES.find((p) => p.id === selectedPhoneId) ?? PHONES[0];
  const featuredPhone =
    PHONES.find((p) => p.id === 'samsung-galaxy-s26-ultra') ?? PHONES[0];

  const effectiveTopNavView: AppView =
    activeView === 'directory' && finderExpanded ? 'finder' : activeView;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        activeView={effectiveTopNavView}
        onNavigate={handleNavigate}
        compareCount={compareIds.length}
      />

      <main className="flex-1">
        {activeView === 'directory' && (
          <DirectoryView
            phones={filteredPhones}
            allPhonesCount={PHONES.length}
            featuredPhone={featuredPhone}
            filters={filters}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            finderExpanded={finderExpanded}
            onToggleFinder={() => setFinderExpanded((v) => !v)}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onSelectPhone={handleSelectPhone}
            onQuickComparePair={handleQuickComparePair}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((v) => !v)}
          />
        )}

        {activeView === 'detail' && (
          <SpecSheetView
            key={selectedPhone.id}
            phone={selectedPhone}
            allPhones={PHONES}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onBack={() => handleNavigate('directory')}
            onSelectPhone={handleSelectPhone}
            onCompareWith={handleCompareWith}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            allPhones={PHONES}
            compareIds={compareIds}
            onSetCompareIds={setCompareIds}
            onSelectPhone={handleSelectPhone}
            onBrowseDirectory={() => handleNavigate('directory')}
          />
        )}

        {activeView === 'benchmarks' && (
          <BenchmarksView
            phones={PHONES}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onSelectPhone={handleSelectPhone}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 dark:text-slate-400">
          <div>
            <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
              SpecAtlas
            </span>
            <span aria-hidden="true"> · </span>
            <span>Smartphone Specifications, Lab Benchmarks &amp; True-Scale Comparison</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('directory')}
              className="hover:text-slate-900 dark:hover:text-slate-100"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('finder')}
              className="hover:text-slate-900 dark:hover:text-slate-100"
            >
              Phone Finder
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('compare')}
              className="hover:text-slate-900 dark:hover:text-slate-100"
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('benchmarks')}
              className="hover:text-slate-900 dark:hover:text-slate-100"
            >
              Benchmarks
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
