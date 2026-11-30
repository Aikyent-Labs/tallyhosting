import { ArrowUpRight, Heart, Images, MessageCircle, Play } from 'lucide-react'
import instagramPosts, { type InstagramPost } from 'virtual:instagram-feed'
import { AnimatedSection } from './AnimatedSection'

const PROFILE_URL = 'https://www.instagram.com/tallyhosting'
const MAX_CARDS = 6

const IG_GRADIENT = 'bg-gradient-to-r from-[#feda75] via-[#d62976] to-[#4f5bd5]'

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
    </svg>
  )
}

/** First line of the caption, without hashtags — used as the card title. */
function captionTitle(caption: string) {
  const firstLine = caption.split('\n').find((line) => line.trim()) ?? ''
  const clean = firstLine.replace(/#[^\s#]+/g, '').trim()
  return clean || 'View on Instagram'
}

function formatCount(n: number) {
  return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

function formatDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function PostCard({ post }: { post: InstagramPost }) {
  const isVideo = post.mediaType === 'VIDEO'
  const isCarousel = post.mediaType === 'CAROUSEL_ALBUM'
  const title = captionTitle(post.caption)
  const date = formatDate(post.timestamp)

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${title} — view on Instagram`}
      className="group relative block aspect-[4/5] w-[70%] flex-shrink-0 snap-start overflow-hidden rounded-2xl bg-navy shadow-md ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/20 sm:w-[45%] md:w-auto"
    >
      <img
        src={post.imageUrl}
        alt={title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />

      {/* gradient so text stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

      {/* top row */}
      <div className="absolute inset-x-3 top-3 flex items-center justify-between">
        {date ? (
          <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            {date}
          </span>
        ) : (
          <span />
        )}
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-navy shadow-sm">
          {isVideo ? (
            <Play className="h-3.5 w-3.5 fill-current" />
          ) : isCarousel ? (
            <Images className="h-4 w-4" />
          ) : (
            <InstagramIcon className="h-4 w-4" />
          )}
        </span>
      </div>

      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-4">
        {(post.likeCount !== null || post.commentsCount !== null) && (
          <div className="mb-2 flex items-center gap-3 text-[11px] font-semibold text-white/90">
            {post.likeCount !== null && (
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 fill-current" />
                {formatCount(post.likeCount)}
              </span>
            )}
            {post.commentsCount !== null && (
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                {formatCount(post.commentsCount)}
              </span>
            )}
          </div>
        )}
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">{title}</h3>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/80 transition-colors group-hover:text-white">
          <span className={`h-1.5 w-1.5 rounded-full ${IG_GRADIENT}`} />
          {isVideo ? 'Watch Reel' : 'View Post'}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  )
}

/** Instagram feed shown on the home page below the CTA banner. */
export function InstagramFeedSection() {
  const posts = instagramPosts.slice(0, MAX_CARDS)

  return (
    <section className="pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="mx-auto mb-8 max-w-3xl text-center lg:mb-10">
          <span
            className={`inline-flex items-center gap-2 rounded-full ${IG_GRADIENT} px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] text-white shadow-md shadow-[#d62976]/20 sm:text-xs`}
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            STAY CONNECTED
          </span>
          <h2 className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-3xl lg:text-4xl">
            Follow Us on <span className="text-primary">Instagram</span>
          </h2>
          <p className="mt-3 text-sm text-gray-500 sm:text-base">
            Latest offers, product updates and Tally tips — straight from our feed.
          </p>
        </AnimatedSection>

        {posts.length > 0 && (
          <AnimatedSection>
            {/* horizontal swipe on mobile, grid on desktop */}
            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6 [&::-webkit-scrollbar]:hidden">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </AnimatedSection>
        )}

        <div className="mt-8 flex justify-center">
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded-xl ${IG_GRADIENT} px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#d62976]/25 transition-transform hover:-translate-y-0.5`}
          >
            <InstagramIcon className="h-4 w-4" />
            Follow @tallyhosting on Instagram
          </a>
        </div>
      </div>
    </section>
  )
}
