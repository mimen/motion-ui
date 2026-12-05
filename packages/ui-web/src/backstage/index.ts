import type { ComponentType } from 'react';
import type { WebId } from '@motion-ui/tokens';
import { CalendarChips, CalendarChipsDemo, type CalendarDay, type Post } from './calendar-chips';
import { ChannelBadge, ChannelBadgeDemo } from './channel-badge';
import { ChecklistProgress, ChecklistProgressDemo } from './checklist-progress';
import {
  CollapsingBreadcrumb,
  CollapsingBreadcrumbDemo,
  foldCount,
  type Crumb,
} from './collapsing-breadcrumb';
import { CountTabs, CountTabsDemo, type CountTab } from './count-tabs';
import { DecisionCard, DecisionCardDemo, type Change, type Outcome } from './decision-card';
import { ExpandingRow, ExpandingRowDemo, type ExpandingRowProps } from './expanding-row';
import { FilterChips, FilterChipsDemo, type FilterOption } from './filter-chips';
import { OwnerChip, OwnerChipDemo, type OwnerChipProps } from './owner-chip';
import { Digits, type LinkProps, type RenderLink } from './shared';
import { PhaseTimeline, PhaseTimelineDemo, type Phase } from './phase-timeline';
import { SidebarTree, SidebarTreeDemo, type TreeNode } from './sidebar-tree';
import { StatStrip, StatStripDemo, type Stat } from './stat-strip';
import { StatusPill, StatusPillDemo, type Status } from './status-pill';
import { TaskCheck, TaskCheckDemo, type Task } from './task-check';
import { TriageRow, TriageRowDemo, type Triage } from './triage-row';

export {
  CalendarChips,
  ChannelBadge,
  ChecklistProgress,
  CollapsingBreadcrumb,
  CountTabs,
  DecisionCard,
  Digits,
  ExpandingRow,
  FilterChips,
  foldCount,
  OwnerChip,
  PhaseTimeline,
  SidebarTree,
  StatStrip,
  StatusPill,
  TaskCheck,
  TriageRow,
};
export type {
  CalendarDay,
  Change,
  CountTab,
  Crumb,
  ExpandingRowProps,
  FilterOption,
  LinkProps,
  Outcome,
  OwnerChipProps,
  Phase,
  Post,
  RenderLink,
  Stat,
  Status,
  Task,
  TreeNode,
  Triage,
};

export const backstageDemos = {
  'stat-strip': StatStripDemo,
  'expanding-row': ExpandingRowDemo,
  'checklist-progress': ChecklistProgressDemo,
  'status-pill': StatusPillDemo,
  'owner-chip': OwnerChipDemo,
  'sidebar-tree': SidebarTreeDemo,
  'count-tabs': CountTabsDemo,
  'collapsing-breadcrumb': CollapsingBreadcrumbDemo,
  'channel-badge': ChannelBadgeDemo,
  'phase-timeline': PhaseTimelineDemo,
  'calendar-chips': CalendarChipsDemo,
  'filter-chips': FilterChipsDemo,
  'triage-row': TriageRowDemo,
  'task-check': TaskCheckDemo,
  'decision-card': DecisionCardDemo,
} satisfies Partial<Record<WebId, ComponentType>>;
