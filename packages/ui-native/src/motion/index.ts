import type { ComponentType } from 'react';
import type { NativeId } from '@motion-ui/tokens';
import { MorphButton, MorphButtonDemo } from './morph-button';
import { Switch, StretchySwitchDemo } from './stretchy-switch';
import { LiquidTabs, LiquidTabsDemo } from './liquid-tabs';
import { RubberSlider, RubberSliderDemo } from './rubber-slider';
import { MediaPlayer, MediaPlayerDemo } from './media-player';
import { DrawingChart, DrawingChartDemo } from './drawing-chart';
import { CommandPalette, CommandPaletteDemo } from './command-palette';
import { ToastStack, ToastStackDemo, createToaster } from './toast-stack';
import { DynamicIsland, DynamicIslandDemo } from './dynamic-island';
import { RollingNumber, RollingNumberDemo } from './rolling-number';
import { OtpInput, OtpInputDemo } from './otp-input';
import { HoldToDelete, HoldToDeleteDemo } from './hold-to-delete';

export type { IslandState } from './dynamic-island';
export type { Toaster, ToastInput } from './toast-stack';

export {
  MorphButton,
  Switch,
  LiquidTabs,
  RubberSlider,
  MediaPlayer,
  DrawingChart,
  CommandPalette,
  ToastStack,
  createToaster,
  DynamicIsland,
  RollingNumber,
  OtpInput,
  HoldToDelete,
};

export const motionDemos = {
  'morph-button': MorphButtonDemo,
  'stretchy-switch': StretchySwitchDemo,
  'liquid-tabs': LiquidTabsDemo,
  'rubber-slider': RubberSliderDemo,
  'media-player': MediaPlayerDemo,
  'drawing-chart': DrawingChartDemo,
  'command-palette': CommandPaletteDemo,
  'toast-stack': ToastStackDemo,
  'dynamic-island': DynamicIslandDemo,
  'rolling-number': RollingNumberDemo,
  'otp-input': OtpInputDemo,
  'hold-to-delete': HoldToDeleteDemo,
} satisfies Partial<Record<NativeId, ComponentType>>;
