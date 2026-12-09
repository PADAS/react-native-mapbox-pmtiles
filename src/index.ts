import { NativeModules } from 'react-native';

export type TileExtension = 'mvt' | 'pbf' | 'png' | 'jpg' | 'webp' | 'avif';

/** The file's tile type, named as the extension `tileUrl` takes. */
export type TileType = 'mvt' | 'png' | 'jpg' | 'webp' | 'avif' | 'unknown';

export interface PMTilesInfo {
  /** From the header. `'unknown'` when the file does not say. */
  tileType: TileType;
  minZoom: number;
  maxZoom: number;
  /** `[west, south, east, north]` in degrees. */
  bounds: [number, number, number, number];
  /** `[longitude, latitude]` in degrees. */
  center: [number, number];
  centerZoom: number;
  /**
   * The file's JSON metadata: `{}` when the file has none or it cannot be read.
   * Keys depend on the tool that wrote the file (e.g. `name`, `attribution`, `vector_layers`).
   */
  metadata: Record<string, unknown>;
}

interface NativeInfo extends Omit<PMTilesInfo, 'metadata'> {
  metadata: string | null;
}

interface RNMapboxPMTilesModule {
  install(directory: string): void;
  getInfo(name: string): Promise<NativeInfo>;
}

const { RNMapboxPMTiles } = NativeModules as { RNMapboxPMTiles?: RNMapboxPMTilesModule };

export const PMTILES_HOST = 'https://pmtiles.local';

const nativeModule = (): RNMapboxPMTilesModule => {
  if (!RNMapboxPMTiles) {
    throw new Error('react-native-mapbox-pmtiles: native module not linked, rebuild the app');
  }
  return RNMapboxPMTiles;
};

export const install = (directory: string) => {
  nativeModule().install(directory);
};

const parseMetadata = (text: string | null): Record<string, unknown> => {
  if (!text) {
    return {};
  }
  try {
    const value: unknown = JSON.parse(text);
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
};

/**
 * Reads the header and metadata of `<directory>/<name>.pmtiles`.
 * Rejects with code `E_PMTILES_NOT_FOUND` when the file is missing or is not a PMTiles v3 file,
 * or when `install` has not been called.
 */
export const getInfo = async (name: string): Promise<PMTilesInfo> => {
  const info = await nativeModule().getInfo(name);
  return { ...info, metadata: parseMetadata(info.metadata) };
};

export const tileUrl = (name: string, extension: TileExtension) => `${PMTILES_HOST}/${name}/{z}/{x}/{y}.${extension}`;
