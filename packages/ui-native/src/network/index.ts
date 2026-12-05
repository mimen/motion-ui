import type { ComponentType } from 'react';
import type { NativeId } from '@motion-ui/tokens';
import { EventCard, EventCardDemo, EventRail } from './event-card';
import { LevelLadder, LevelLadderDemo } from './level-ladder';
import { MembershipCard, MembershipCardDemo } from './membership-card';
import { Podium, PodiumDemo } from './podium';
import { QrCode } from './qr-code';
import { StatsCounter, StatsCounterDemo } from './stats-counter';
import { TicketReveal, TicketRevealDemo } from './ticket-reveal';
import { TierChip, TierChipDemo } from './tier-chip';

export type { EventCardData } from './event-card';

export {
  EventCard,
  EventRail,
  LevelLadder,
  MembershipCard,
  Podium,
  QrCode,
  StatsCounter,
  TicketReveal,
  TierChip,
};

export const networkDemos = {
  'membership-card': MembershipCardDemo,
  podium: PodiumDemo,
  'level-ladder': LevelLadderDemo,
  'event-card': EventCardDemo,
  'ticket-reveal': TicketRevealDemo,
  'tier-chip': TierChipDemo,
  'stats-counter': StatsCounterDemo,
} satisfies Partial<Record<NativeId, ComponentType>>;
