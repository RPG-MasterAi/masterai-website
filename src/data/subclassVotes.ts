// The count of the community vote on the new subclasses (Marco, 2026-12-07): one Discord post per subclass,
// 👍 and 👎 reactions. Kelly counts them, Nellie writes them here; the page /subclass-vote ranks by 👍 − 👎.
// Keys are the subclass numbers in src/data/subclasses.ts. `updated` empty = voting not counted yet.
import { SUBCLASS_VOTE } from './links'

export const VOTES_UPDATED = ''

export const VOTES: Record<string, { up: number; down: number }> = {}

// The Discord post of each subclass (from Kelly once they are published). Until then the vote links go to the server.
export const POSTS: Record<string, string> = {}
export const votePath = (n: string) => POSTS[n] ?? SUBCLASS_VOTE
