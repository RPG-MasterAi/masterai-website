// The count of the community vote on the new subclasses (Marco, 2026-12-07): one Discord post per subclass,
// 👍 and 👎 reactions. Kelly counts them, Nellie writes them here; the page /subclass-vote ranks by 👍 − 👎.
// Keys are the subclass numbers in src/data/subclasses.ts. `updated` empty = voting not counted yet.
import { SUBCLASS_VOTE } from './links'

export const VOTES_UPDATED = ''

export const VOTES: Record<string, { up: number; down: number }> = {}

// The Discord post of each subclass (from Kelly). Posted by Kelly in the forum the-voting-hall on 2026-12-08. Only members of the server can open them.
export const POSTS: Record<string, string> = {
  '01': 'https://discord.com/channels/1126909168239001701/1579652034905382962', // Path of the Dragon Voice
  '02': 'https://discord.com/channels/1126909168239001701/1579652053838598194', // Path of the Titan's Blood
  '03': 'https://discord.com/channels/1126909168239001701/1579652056023568480', // College of Feathered Gossip
  '04': 'https://discord.com/channels/1126909168239001701/1579652059051855913', // College of the Iron Skillet
  '05': 'https://discord.com/channels/1126909168239001701/1579652065368477746', // Bladecaster
  '06': 'https://discord.com/channels/1126909168239001701/1579652067885064334', // Banner of the Fallen
  '07': 'https://discord.com/channels/1126909168239001701/1579652077754253423', // Circle of Many Skins
  '08': 'https://discord.com/channels/1126909168239001701/1579652079755075786', // Circle of Tides
  '09': 'https://discord.com/channels/1126909168239001701/1579652081852219442', // Inquisition Domain
  '10': 'https://discord.com/channels/1126909168239001701/1579652084070875136', // Bonebinder Domain
  '11': 'https://discord.com/channels/1126909168239001701/1579652086864552059', // Planar Argonaut
  '12': 'https://discord.com/channels/1126909168239001701/1579652093579497543', // Crystal Tamer
  '13': 'https://discord.com/channels/1126909168239001701/1579652095852679179', // Deepstalker
  '14': 'https://discord.com/channels/1126909168239001701/1579652098424049756', // Way of the Psionic Saber
  '15': 'https://discord.com/channels/1126909168239001701/1579652110948245545', // Way of the Empty Cup
  '16': 'https://discord.com/channels/1126909168239001701/1579652120674566264', // Oath of the Dragonrider
  '17': 'https://discord.com/channels/1126909168239001701/1579652129939923027', // Nightfall Blade
  '18': 'https://discord.com/channels/1126909168239001701/1579652139981082764', // Ghostfingers
  '19': 'https://discord.com/channels/1126909168239001701/1579652149321924649', // Dreamlord Bloodline
  '20': 'https://discord.com/channels/1126909168239001701/1579652157353758873', // Living Lightning
  '21': 'https://discord.com/channels/1126909168239001701/1579652175817080954', // School of Divination
  '22': 'https://discord.com/channels/1126909168239001701/1579652182729556138', // School of Necromancy
  '23': 'https://discord.com/channels/1126909168239001701/1580747069595852900', // Oath of the Black Sun (11/12)
  '24': 'https://discord.com/channels/1126909168239001701/1580747073454604428', // Oath of the Last Pursuit
  '25': 'https://discord.com/channels/1126909168239001701/1580747076919238809', // Pact of the Burning Gaze
  '26': 'https://discord.com/channels/1126909168239001701/1580747080748507317', // The Sworn Blade
}
export const VOTE_PINNED = 'https://discord.com/channels/1126909168239001701/1579652020955254834'
export const votePath = (n: string) => POSTS[n] ?? SUBCLASS_VOTE
