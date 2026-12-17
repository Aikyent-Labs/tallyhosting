/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEBSITE_URL: string
  readonly VITE_CUSTOMER_PORTAL_URL: string
  readonly VITE_PARTNER_PORTAL_URL: string
  readonly VITE_API_URL: string
  /** Cevious Cloud public API base — must end with /api/v1 (no trailing slash) */
  readonly VITE_CEVIOUS_API_BASE: string
  /** "true" shows the festive Diwali hero instead of the regular one */
  readonly VITE_DIWALI_OFFER?: string
  /** Cevious backend endpoint that adds Contact Us leads to the "Tallyhosting" sheet tab */
  readonly VITE_CONTACT_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Instagram posts fetched at build time by the `instagram-feed` Vite plugin (vite.config.ts). */
declare module 'virtual:instagram-feed' {
  export interface InstagramPost {
    id: string
    caption: string
    /** IMAGE | VIDEO | CAROUSEL_ALBUM */
    mediaType: string
    imageUrl: string
    permalink: string
    timestamp: string
    likeCount: number | null
    commentsCount: number | null
  }
  const posts: InstagramPost[]
  export default posts
}
