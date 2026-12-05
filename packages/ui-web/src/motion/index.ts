import type { ComponentType } from 'react';
import type { WebId } from '@motion-ui/tokens';
import { CommandPalette, CommandPaletteDemo, type PaletteItem } from './command-palette';
import { DrawingChart } from './drawing-chart';
import { DynamicIsland, DynamicIslandDemo } from './dynamic-island';
import { HoldToDelete, HoldToDeleteDemo } from './hold-to-delete';
import { LiquidTabs } from './liquid-tabs';
import { MediaPlayer } from './media-player';
import { MorphButton, MorphButtonDemo } from './morph-button';
import { OtpInput, OtpInputDemo } from './otp-input';
import { RollingNumber } from './rolling-number';
import { RubberSlider } from './rubber-slider';
import { Switch, StretchySwitchDemo } from './stretchy-switch';
import { ToastStack, ToastStackDemo, createToaster } from './toast-stack';

export type { IslandState } from './dynamic-island';
export type { Toaster, ToastInput } from './toast-stack';

export type { PaletteItem };

export {
  CommandPalette,
  DrawingChart,
  DynamicIsland,
  HoldToDelete,
  LiquidTabs,
  MediaPlayer,
  MorphButton,
  OtpInput,
  RollingNumber,
  RubberSlider,
  Switch,
  ToastStack,
  createToaster,
};

export const motionDemos = {
  'morph-button': MorphButtonDemo,
  'stretchy-switch': StretchySwitchDemo,
  'liquid-tabs': LiquidTabs,
  'rubber-slider': RubberSlider,
  'media-player': MediaPlayer,
  'drawing-chart': DrawingChart,
  'command-palette': CommandPaletteDemo,
  'toast-stack': ToastStackDemo,
  'dynamic-island': DynamicIslandDemo,
  'rolling-number': RollingNumber,
  'otp-input': OtpInputDemo,
  'hold-to-delete': HoldToDeleteDemo,
} satisfies Partial<Record<WebId, ComponentType>>;
