declare namespace Cloudflare {
  interface Env {
    BROKER_EMAIL?: string;
    LEAD_KEY_V1?: string;
    LIMIT_KEY?: string;
    DB?: D1Database;
    BUCKET?: R2Bucket;
  }
}
