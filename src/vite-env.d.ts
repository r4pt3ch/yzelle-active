/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
/** True only in the look-only preview build. */
declare const __IS_PREVIEW__: boolean;

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_DEFAULT_TIMEZONE?: string;
}
