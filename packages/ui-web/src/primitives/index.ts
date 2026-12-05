import type { ComponentType } from 'react';
import type { WebId } from '@motion-ui/tokens';
import { Accordion, AccordionDemo } from './accordion';
import { AvatarStack, AvatarStackDemo } from './avatar-stack';
import { Badge, BadgeDemo } from './badge';
import { Checkbox, CheckboxDemo } from './checkbox';
import { Dialog, DialogDemo } from './dialog';
import { Drawer, DrawerDemo } from './drawer';
import { DropdownMenu, DropdownDemo } from './dropdown';
import { Popover, PopoverDemo } from './popover';
import { Progress, ProgressDemo } from './progress';
import { RadioGroup, RadioGroupDemo } from './radio-group';
import { ActionRow, RowActionsDemo } from './row-actions';
import { SegmentedControl, SegmentedControlDemo } from './segmented-control';
import { Select, SelectDemo } from './select';
import { Sheet, SheetDemo } from './sheet';
import { Skeleton, SkeletonBlock, SkeletonDemo } from './skeleton';

export type { AccordionItem } from './accordion';
export type { Person } from './avatar-stack';
export type { MenuItem } from './dropdown';
export type { RadioOption } from './radio-group';
export type { RowAction } from './row-actions';
export type { Segment } from './segmented-control';
export type { Option } from './select';
export type { OverlayProps } from './ui';

export {
  Accordion,
  ActionRow,
  AvatarStack,
  Badge,
  Checkbox,
  Dialog,
  Drawer,
  DropdownMenu,
  Popover,
  Progress,
  RadioGroup,
  SegmentedControl,
  Select,
  Sheet,
  Skeleton,
  SkeletonBlock,
};

export const primitiveDemos = {
  dialog: DialogDemo,
  sheet: SheetDemo,
  drawer: DrawerDemo,
  select: SelectDemo,
  dropdown: DropdownDemo,
  popover: PopoverDemo,
  accordion: AccordionDemo,
  checkbox: CheckboxDemo,
  'radio-group': RadioGroupDemo,
  'segmented-control': SegmentedControlDemo,
  'row-actions': RowActionsDemo,
  skeleton: SkeletonDemo,
  'avatar-stack': AvatarStackDemo,
  badge: BadgeDemo,
  progress: ProgressDemo,
} satisfies Partial<Record<WebId, ComponentType>>;
