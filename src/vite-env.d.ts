/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Address of the API. Defaults to `/api`, on the same origin as the front end. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
