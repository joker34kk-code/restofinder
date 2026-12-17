/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NOMINATIM_URL?: string;
  readonly VITE_OVERPASS_URLS?: string;
  readonly VITE_TILE_URL?: string;
}
