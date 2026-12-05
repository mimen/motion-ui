# motion-ui

Spring-animated UI components for React on the web (Motion) and Expo (Reanimated), kept here as examples to read and copy from. This is not a library: nothing is published, and apps should not depend on these packages. Open a component file, see how it moves, and copy what you need into your own code.

The galleries run every component live:

- Web: https://mimen.github.io/motion-ui/
- Expo (web export): https://mimen.github.io/motion-ui/native/

The written guidance on when and how to use motion lives in Milad's design standard, under `design/motion.md`. This repo is the code that goes with it.

## Layout

| Path | What it holds |
|---|---|
| [packages/ui-tokens/src/springs.ts](packages/ui-tokens/src/springs.ts) | The spring table every component uses (`snappy`, `smooth`, `lazy`) and `toPhysics`, which converts a preset to stiffness and damping for Reanimated |
| [packages/ui-tokens/src](packages/ui-tokens/src) | Theme colors, fonts, the component catalog, and demo data shared by both platforms |
| [packages/ui-web/src](packages/ui-web/src) | Web components (React, Motion, Radix). `springs.ts` here adapts the table for Motion |
| [packages/ui-native/src](packages/ui-native/src) | Expo components (Reanimated, Gesture Handler). `springs.ts` here adapts the table for Reanimated; `haptics.ts` and `motion-preference.ts` cover haptics and reduced motion |
| [apps/ui-gallery](apps/ui-gallery) | The web gallery (Vite) |
| [apps/ui-gallery-native](apps/ui-gallery-native) | The Expo gallery |
| [preview](preview) | Built output of a separate AUF.network preview app, served at `/motion-ui/preview/network/`. Not source |

The packages are bun workspaces named `@motion-ui/tokens`, `@motion-ui/web`, and `@motion-ui/native`. They are private and exist only so the galleries can import them.

## Components

Each row links the file to read. An empty cell means that platform has no version yet.
### Motion

| Component | Web | Expo |
|---|---|---|
| Morph button | [morph-button.tsx](packages/ui-web/src/motion/morph-button.tsx) | [morph-button.tsx](packages/ui-native/src/motion/morph-button.tsx) |
| Stretchy switch | [stretchy-switch.tsx](packages/ui-web/src/motion/stretchy-switch.tsx) | [stretchy-switch.tsx](packages/ui-native/src/motion/stretchy-switch.tsx) |
| Liquid tabs | [liquid-tabs.tsx](packages/ui-web/src/motion/liquid-tabs.tsx) | [liquid-tabs.tsx](packages/ui-native/src/motion/liquid-tabs.tsx) |
| Rubber slider | [rubber-slider.tsx](packages/ui-web/src/motion/rubber-slider.tsx) | [rubber-slider.tsx](packages/ui-native/src/motion/rubber-slider.tsx) |
| Media player | [media-player.tsx](packages/ui-web/src/motion/media-player.tsx) | [media-player.tsx](packages/ui-native/src/motion/media-player.tsx) |
| Self-drawing chart | [drawing-chart.tsx](packages/ui-web/src/motion/drawing-chart.tsx) | [drawing-chart.tsx](packages/ui-native/src/motion/drawing-chart.tsx) |
| Command palette | [command-palette.tsx](packages/ui-web/src/motion/command-palette.tsx) | [command-palette.tsx](packages/ui-native/src/motion/command-palette.tsx) |
| Toast stack | [toast-stack.tsx](packages/ui-web/src/motion/toast-stack.tsx) | [toast-stack.tsx](packages/ui-native/src/motion/toast-stack.tsx) |
| Dynamic island | [dynamic-island.tsx](packages/ui-web/src/motion/dynamic-island.tsx) | [dynamic-island.tsx](packages/ui-native/src/motion/dynamic-island.tsx) |
| Rolling number | [rolling-number.tsx](packages/ui-web/src/motion/rolling-number.tsx) | [rolling-number.tsx](packages/ui-native/src/motion/rolling-number.tsx) |
| One-time code | [otp-input.tsx](packages/ui-web/src/motion/otp-input.tsx) | [otp-input.tsx](packages/ui-native/src/motion/otp-input.tsx) |
| Hold to delete | [hold-to-delete.tsx](packages/ui-web/src/motion/hold-to-delete.tsx) | [hold-to-delete.tsx](packages/ui-native/src/motion/hold-to-delete.tsx) |

### Primitives

| Component | Web | Expo |
|---|---|---|
| Dialog | [dialog.tsx](packages/ui-web/src/primitives/dialog.tsx) |  |
| Sheet | [sheet.tsx](packages/ui-web/src/primitives/sheet.tsx) |  |
| Drawer | [drawer.tsx](packages/ui-web/src/primitives/drawer.tsx) | [bottom-sheet.tsx](packages/ui-native/src/primitives/bottom-sheet.tsx) |
| Select | [select.tsx](packages/ui-web/src/primitives/select.tsx) |  |
| Dropdown menu | [dropdown.tsx](packages/ui-web/src/primitives/dropdown.tsx) |  |
| Popover | [popover.tsx](packages/ui-web/src/primitives/popover.tsx) |  |
| Accordion | [accordion.tsx](packages/ui-web/src/primitives/accordion.tsx) |  |
| Checkbox | [checkbox.tsx](packages/ui-web/src/primitives/checkbox.tsx) | [checkbox.tsx](packages/ui-native/src/primitives/checkbox.tsx) |
| Radio group | [radio-group.tsx](packages/ui-web/src/primitives/radio-group.tsx) |  |
| Segmented control | [segmented-control.tsx](packages/ui-web/src/primitives/segmented-control.tsx) | [segmented-control.tsx](packages/ui-native/src/primitives/segmented-control.tsx) |
| Row actions | [row-actions.tsx](packages/ui-web/src/primitives/row-actions.tsx) |  |
| Skeleton | [skeleton.tsx](packages/ui-web/src/primitives/skeleton.tsx) | [skeleton.tsx](packages/ui-native/src/primitives/skeleton.tsx) |
| Avatar stack | [avatar-stack.tsx](packages/ui-web/src/primitives/avatar-stack.tsx) | [avatar-stack.tsx](packages/ui-native/src/primitives/avatar-stack.tsx) |
| Badge | [badge.tsx](packages/ui-web/src/primitives/badge.tsx) |  |
| Progress | [progress.tsx](packages/ui-web/src/primitives/progress.tsx) | [progress.tsx](packages/ui-native/src/primitives/progress.tsx) |

### Backstage · Data

| Component | Web | Expo |
|---|---|---|
| Stat strip | [stat-strip.tsx](packages/ui-web/src/backstage/stat-strip.tsx) |  |
| Expanding table row | [expanding-row.tsx](packages/ui-web/src/backstage/expanding-row.tsx) |  |
| Checklist progress | [checklist-progress.tsx](packages/ui-web/src/backstage/checklist-progress.tsx) |  |
| Status pill | [status-pill.tsx](packages/ui-web/src/backstage/status-pill.tsx) |  |
| Owner chip | [owner-chip.tsx](packages/ui-web/src/backstage/owner-chip.tsx) |  |

### Backstage · Navigation

| Component | Web | Expo |
|---|---|---|
| Sidebar tree | [sidebar-tree.tsx](packages/ui-web/src/backstage/sidebar-tree.tsx) |  |
| Count-badge tabs | [count-tabs.tsx](packages/ui-web/src/backstage/count-tabs.tsx) |  |
| Collapsing breadcrumb | [collapsing-breadcrumb.tsx](packages/ui-web/src/backstage/collapsing-breadcrumb.tsx) |  |
| Channel badge | [channel-badge.tsx](packages/ui-web/src/backstage/channel-badge.tsx) |  |

### Backstage · Planning

| Component | Web | Expo |
|---|---|---|
| Phase timeline | [phase-timeline.tsx](packages/ui-web/src/backstage/phase-timeline.tsx) |  |
| Calendar chips | [calendar-chips.tsx](packages/ui-web/src/backstage/calendar-chips.tsx) |  |
| Filter chips | [filter-chips.tsx](packages/ui-web/src/backstage/filter-chips.tsx) |  |

### Backstage · Inbox

| Component | Web | Expo |
|---|---|---|
| Swipe-to-triage row | [triage-row.tsx](packages/ui-web/src/backstage/triage-row.tsx) |  |
| Task check | [task-check.tsx](packages/ui-web/src/backstage/task-check.tsx) |  |
| Decision card | [decision-card.tsx](packages/ui-web/src/backstage/decision-card.tsx) |  |

### AUF.network

| Component | Web | Expo |
|---|---|---|
| Membership card | [membership-card.tsx](packages/ui-web/src/network/membership-card.tsx) | [membership-card.tsx](packages/ui-native/src/network/membership-card.tsx) |
| Leaderboard podium | [podium.tsx](packages/ui-web/src/network/podium.tsx) | [podium.tsx](packages/ui-native/src/network/podium.tsx) |
| Level ladder | [level-ladder.tsx](packages/ui-web/src/network/level-ladder.tsx) | [level-ladder.tsx](packages/ui-native/src/network/level-ladder.tsx) |
| Event card | [event-card.tsx](packages/ui-web/src/network/event-card.tsx) | [event-card.tsx](packages/ui-native/src/network/event-card.tsx) |
| Ticket reveal | [ticket-reveal.tsx](packages/ui-web/src/network/ticket-reveal.tsx) | [ticket-reveal.tsx](packages/ui-native/src/network/ticket-reveal.tsx) |
| Tier chip | [tier-chip.tsx](packages/ui-web/src/network/tier-chip.tsx) | [tier-chip.tsx](packages/ui-native/src/network/tier-chip.tsx) |
| Stats counter | [stats-counter.tsx](packages/ui-web/src/network/stats-counter.tsx) | [stats-counter.tsx](packages/ui-native/src/network/stats-counter.tsx) |

## Running the galleries

You need [bun](https://bun.sh) and Node 20.19.4 or later.

```sh
bun install
bun run dev          # web gallery at http://localhost:5173/motion-ui/
bun run dev:native   # Expo gallery in the browser; press i or a in the Expo CLI for a simulator
```

Checks and builds:

```sh
bun run typecheck
bun run lint
bun run test
bun run site         # builds both galleries into _site/, the folder Pages serves
```

## Publishing

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) runs the checks on every push and pull request. On `main` it also builds `_site/` and deploys it to GitHub Pages.

## Fonts

Geist and Geist Mono are under the SIL Open Font License ([packages/ui-tokens/fonts/Geist-OFL.txt](packages/ui-tokens/fonts/Geist-OFL.txt)). Izoard and Signate are commercial fonts used by the Afternoon Umbrella Friends brand themes. They are not open-licensed and are here only so the galleries can render those themes. Do not copy them into other projects.
