// Live vote counts for /subclass-vote (Marco, 2026-12-08): a Cloudflare Pages Function that reads the 👍/👎
// reactions on each subclass's Discord forum post and returns { updated, votes: { [n]: { up, down } } }.
// Needs the secret DISCORD_BOT_TOKEN (Cloudflare dashboard > Pages > masterai-website > Settings > Variables and
// Secrets). The bot must be able to see the forum (View Channel + Read Message History). Discord is called at most
// every CACHE_SECONDS thanks to the Cache API; on a Discord failure the stale copy is served when there is one.
import { POSTS } from '../../src/data/subclassVotes'

// Minimal types: @cloudflare/workers-types is not installed and we do not add dependencies.
type Env = { DISCORD_BOT_TOKEN?: string }
type PagesFunction<E = Env> = (ctx: {
  request: Request
  env: E
  waitUntil: (p: Promise<unknown>) => void
}) => Response | Promise<Response>
declare const caches: { default: Cache }

const CACHE_SECONDS = 120
const BATCH = 5
const UP = '👍'
const DOWN = '👎'

type Votes = Record<string, { up: number; down: number; other: number }>
type DiscordMessage = { reactions?: { emoji: { name: string | null }; count: number }[] }

// The forum post of each subclass is a thread whose starter message id == thread id.
const threadId = (url: string) => url.split('/').pop() ?? ''

class DiscordError extends Error {
  constructor(public status: number, public retryAfter = 0) {
    super(`Discord ${status}`)
  }
}

async function readThread(id: string, token: string): Promise<{ up: number; down: number; other: number }> {
  const r = await fetch(`https://discord.com/api/v10/channels/${id}/messages/${id}`, {
    headers: { Authorization: `Bot ${token}`, 'User-Agent': 'masterai-website (https://rpgmaster.ai, 1.0)' }
  })
  if (r.status === 429) {
    const body = (await r.json().catch(() => ({}))) as { retry_after?: number }
    throw new DiscordError(429, Number(body.retry_after) || 1)
  }
  if (!r.ok) throw new DiscordError(r.status)
  const m = (await r.json()) as DiscordMessage
  let up = 0
  let down = 0
  let other = 0
  for (const re of m.reactions ?? []) {
    // 👍🏽 and 👍 are different reactions on Discord: skin tones and variation selectors count as the plain thumb.
    const name = (re.emoji.name ?? '').replace(/[\u{1F3FB}-\u{1F3FF}️]/gu, '')
    if (name === UP) up += re.count
    else if (name === DOWN) down += re.count
    else other += re.count // not a vote; reported so we can tell people used another emoji
  }
  return { up, down, other }
}

async function readAll(token: string): Promise<Votes> {
  const entries = Object.entries(POSTS)
  const votes: Votes = {}
  for (let i = 0; i < entries.length; i += BATCH) {
    const batch = entries.slice(i, i + BATCH)
    const results = await Promise.all(batch.map(([, url]) => readThread(threadId(url), token)))
    batch.forEach(([n], k) => (votes[n] = results[k]))
  }
  return votes
}

const json = (body: unknown, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', ...extra }
  })

export const onRequestGet: PagesFunction = async ({ request, env, waitUntil }) => {
  // One cache key for everybody, whatever the query string; a second, long-lived copy is the stale fallback.
  const base = new URL('/api/subclass-votes', request.url)
  const cacheKey = new Request(base.toString(), { method: 'GET' })
  const staleKey = new Request(base.toString() + '?stale', { method: 'GET' })
  const cache = caches.default
  const cached = await cache.match(cacheKey)
  if (cached) return cached

  const token = env.DISCORD_BOT_TOKEN
  if (!token) return json({ error: 'DISCORD_BOT_TOKEN is not configured' }, 503, { 'Cache-Control': 'no-store' })

  try {
    const votes = await readAll(token)
    const body = { updated: new Date().toISOString(), votes }
    // Stored with the TTL for the edge cache; the browser copy (max-age=60) comes from json().
    const toStore = json(body, 200, { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` })
    const toKeep = json(body, 200, { 'Cache-Control': 'public, max-age=86400' })
    waitUntil(Promise.all([cache.put(cacheKey, toStore), cache.put(staleKey, toKeep)]))
    return json(body, 200)
  } catch (e) {
    const status = e instanceof DiscordError ? e.status : 0
    const retryAfter = e instanceof DiscordError && e.status === 429 ? Math.ceil(e.retryAfter) : 30
    // Discord down or rate limited: the last good count, if we still have one, is better than nothing.
    const stale = await cache.match(staleKey)
    if (stale) {
      const text = await stale.text()
      return json(JSON.parse(text), 200, { 'X-Stale': '1' })
    }
    return json(
      { error: status === 429 ? 'Discord rate limit' : `Discord unavailable${status ? ` (${status})` : ''}` },
      503,
      { 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter) }
    )
  }
}
