import type { CatalogEntry } from './types';

export const networkCatalog = [
  {
    id: 'membership-card',
    title: 'Membership card',
    blurb: 'Drag to tilt, tap to flip to the back.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'podium',
    title: 'Leaderboard podium',
    blurb: 'The top three rise into place in rank order.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'level-ladder',
    title: 'Level ladder',
    blurb: 'The fill climbs to your level and the next rung waits.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'event-card',
    title: 'Event card',
    blurb: 'The artwork drifts against the scroll.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'ticket-reveal',
    title: 'Ticket reveal',
    blurb: 'Tap to reveal the QR code behind the ticket stub.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'tier-chip',
    title: 'Tier chip',
    blurb: 'A tier label with a single slow shimmer when it changes.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
  {
    id: 'stats-counter',
    title: 'Stats counter',
    blurb: 'Tickets, clicks and earnings count up to their values.',
    group: 'AUF.network',
    platforms: ['web', 'native'],
  },
] as const satisfies readonly CatalogEntry[];
