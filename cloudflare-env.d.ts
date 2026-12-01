/// <reference types="vite/client" />

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    INQUIRY_MAIL: SendEmail;
    INQUIRY_EMAIL_TO?: string;
  }
}
