export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  R2: R2Bucket;
  OPENAI_API_KEY: string;
  AI_MODEL: string;
  ENV: string;
}
