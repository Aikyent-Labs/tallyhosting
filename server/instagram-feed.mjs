const GRAPH_BASE = 'https://graph.facebook.com'
const IG_GRAPH_BASE = 'https://graph.instagram.com'
const FIELDS = [
  'id',
  'caption',
  'media_type',
  'media_url',
  'thumbnail_url',
  'permalink',
  'timestamp',
  'like_count',
  'comments_count',
].join(',')

/**
 * Fetches the latest posts of an Instagram Business/Creator account via the
 * Instagram Graph API. Runs server-side only (Vite build / dev server) so the
 * access token never reaches the browser bundle.
 *
 * @returns {Promise<Array<{id:string,caption:string,mediaType:string,imageUrl:string,permalink:string,timestamp:string,likeCount:number|null,commentsCount:number|null}>>}
 */
export async function fetchInstagramPosts({ accessToken, userId, limit = 12 }) {
  const params = new URLSearchParams({ fields: FIELDS, limit: String(limit), access_token: accessToken })
  // "IG..." tokens come from "Instagram API with Instagram Login" and only work on graph.instagram.com;
  // "EAA..." tokens (Facebook Login / system user) use graph.facebook.com with the IG business account ID.
  const isInstagramLoginToken = accessToken.startsWith('IG')
  const base = isInstagramLoginToken ? IG_GRAPH_BASE : GRAPH_BASE
  const owner = isInstagramLoginToken ? 'me' : encodeURIComponent(userId)
  const res = await fetch(`${base}/${owner}/media?${params}`, {
    signal: AbortSignal.timeout(15000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `HTTP ${res.status}`)
  }

  const items = Array.isArray(data.data) ? data.data : []
  return items
    .map((item) => ({
      id: String(item.id),
      caption: String(item.caption || ''),
      mediaType: String(item.media_type || 'IMAGE'),
      // Videos/reels expose a still frame via thumbnail_url; images/carousels via media_url.
      imageUrl: String((item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url) || item.thumbnail_url || ''),
      permalink: String(item.permalink || ''),
      timestamp: String(item.timestamp || ''),
      likeCount: typeof item.like_count === 'number' ? item.like_count : null,
      commentsCount: typeof item.comments_count === 'number' ? item.comments_count : null,
    }))
    .filter((post) => post.imageUrl && post.permalink)
}

/** Downloads an image so it can be self-hosted (Instagram CDN URLs expire). */
export async function downloadImage(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return new Uint8Array(await res.arrayBuffer())
}
