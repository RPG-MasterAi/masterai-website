// Store and community links — single source of truth for the whole site.
// Verified 2026-09-30. The App Store URL has no country code on purpose:
// Apple redirects each visitor to their own country store.
export const STORE = {
  android: 'https://play.google.com/store/apps/details?id=ai.rpgmaster.masterai',
  ios: 'https://apps.apple.com/app/id6744970225'
}

export const DISCORD = 'https://discord.gg/bPrEUFtjnp'

// Where the community votes on the new subclasses (2026-12-07). The server invite for now: it becomes the
// voting channel's link once Kelly has opened it.
export const SUBCLASS_VOTE = DISCORD

// The Realm Crier, the players' newspaper: a static page in public/realm-crier (not a route), so a plain <a>.
// English only (Marco, 2026-11-28). Every issue lives at this address; changing it breaks the links shared on Discord.
export const GAZETTE = '/realm-crier/'

// Pages that exist. A menu entry is added here only when its page is live.
export const SITE_NAV = [
  { to: '/adventures', label: 'Adventures' },
  { to: '/classes', label: 'Classes' },
  { to: '/roadmap', label: 'Roadmap' }
]
