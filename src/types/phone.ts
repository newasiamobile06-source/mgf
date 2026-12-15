export type BrandName =
  | 'Apple'
  | 'Samsung'
  | 'Google'
  | 'Xiaomi'
  | 'OnePlus'
  | 'Sony'
  | 'Nothing'
  | 'Asus'
  | 'Motorola'
  | 'Vivo';

export type ChipsetVendor = 'Apple' | 'Qualcomm' | 'MediaTek' | 'Google' | 'Samsung';

export type ChassisStyle =
  | 'pro-triangle'
  | 's-ultra-rings'
  | 'pixel-visor'
  | 'circular-camera'
  | 'book-fold'
  | 'flip-fold'
  | 'glyph-dual'
  | 'vertical-pill'
  | 'gaming-bar'
  | 'classic-dual';

export interface PhoneColorway {
  name: string;
  hex: string;
  frameHex: string;
}

export interface SpecRow {
  label: string;
  value: string;
  /** Optional numeric comparison key for advantage detection */
  metricKey?: keyof PhoneMetrics;
  /** Higher is better ('max') or lower is better ('min') */
  better?: 'max' | 'min';
}

export interface SpecCategory {
  id:
    | 'network'
    | 'launch'
    | 'body'
    | 'display'
    | 'platform'
    | 'memory'
    | 'mainCamera'
    | 'selfieCamera'
    | 'sound'
    | 'comms'
    | 'features'
    | 'battery'
    | 'misc';
  title: string;
  rows: SpecRow[];
}

export interface PhoneMetrics {
  releaseYear: number;
  priceUsd: number;
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
  unfoldedWidthMm?: number;
  unfoldedThicknessMm?: number;
  cornerRadiusMm: number;
  weightG: number;
  screenInches: number;
  screenToBodyPct: number;
  ppi: number;
  refreshRateHz: number;
  peakNitsMeasured: number;
  ramGb: number;
  storageBaseGb: number;
  mainCameraMp: number;
  batteryMah: number;
  wiredWatts: number;
  wirelessWatts: number;
  chargeZeroToHundredMin: number;
  geekbenchSingle: number;
  geekbenchMulti: number;
  antutuV10: number;
  gpu3dMarkWildLifeExtreme: number;
  activeUseHours: number;
  loudspeakerLufs: number;
}

export interface PhoneFlags {
  isFoldable: boolean;
  hasIp68Or69: boolean;
  hasAudioJack: boolean;
  hasMicroSd: boolean;
  hasWirelessCharging: boolean;
  hasPeriscopeTelephoto: boolean;
  hasStylus: boolean;
  hasUwb: boolean;
}

export interface Phone {
  id: string;
  brand: BrandName;
  model: string;
  tagline: string;
  category: 'Flagship' | 'Camera Flagship' | 'Foldable' | 'Gaming' | 'Upper Midrange' | 'Compact Flagship';
  chipsetVendor: ChipsetVendor;
  chipsetShort: string;
  osShort: string;
  displayShort: string;
  cameraShort: string;
  batteryShort: string;
  imageUrl?: string;
  chassisStyle: ChassisStyle;
  colorways: PhoneColorway[];
  metrics: PhoneMetrics;
  flags: PhoneFlags;
  specs: SpecCategory[];
  editorialSummary: string;
  pros: string[];
  cons: string[];
}

export interface FinderFilters {
  query: string;
  brand: BrandName | 'All';
  category: Phone['category'] | 'All';
  chipsetVendor: ChipsetVendor | 'All';
  minYear: number;
  maxPrice: number;
  minScreenInches: number;
  minRefreshRate: number;
  minBatteryMah: number;
  minRamGb: number;
  requiredFlags: (keyof PhoneFlags)[];
}

export type SortKey =
  | 'latest'
  | 'price-asc'
  | 'price-desc'
  | 'battery-hours'
  | 'antutu'
  | 'brightness'
  | 'weight-asc';
