import type { ComponentType } from 'react';
import type { NativeId } from '@motion-ui/tokens';
import { AvatarStack, AvatarStackDemo } from './avatar-stack';
import { BottomSheet, DrawerDemo } from './bottom-sheet';
import { Checkbox, CheckboxDemo } from './checkbox';
import { Progress, ProgressDemo } from './progress';
import { SegmentedControl, SegmentedControlDemo } from './segmented-control';
import { Skeleton, SkeletonDemo } from './skeleton';

export { AvatarStack, BottomSheet, Checkbox, Progress, SegmentedControl, Skeleton };

export const primitiveDemos = {
  drawer: DrawerDemo,
  'segmented-control': SegmentedControlDemo,
  skeleton: SkeletonDemo,
  checkbox: CheckboxDemo,
  progress: ProgressDemo,
  'avatar-stack': AvatarStackDemo,
} satisfies Partial<Record<NativeId, ComponentType>>;
