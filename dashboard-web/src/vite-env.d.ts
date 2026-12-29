/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly PROD: boolean;
  readonly DEV: boolean;
  /** Supabase 项目地址，如 https://xxx.supabase.co */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase publishable / anon key（公开密钥，可下发前端） */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
