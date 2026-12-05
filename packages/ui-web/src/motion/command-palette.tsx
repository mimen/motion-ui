import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Inbox,
  LayoutGrid,
  Link2,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type PaletteItem = {
  group: string;
  label: string;
  icon?: ComponentType | undefined;
  keys?: string[] | undefined;
  /** Identifies the item when labels repeat; defaults to label. Search matches both. */
  value?: string | undefined;
};

function byGroup(items: readonly PaletteItem[]) {
  const groups = new Map<string, PaletteItem[]>();
  for (const item of items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  return [...groups];
}

const Kbd = ({ children }: { children: string }) => (
  <kbd className="grid h-5 min-w-5 place-items-center rounded-ui-sm border border-ui-hair bg-ui-surface px-1 font-ui-mono text-[11px] text-ui-ink-soft">
    {children}
  </kbd>
);

/**
 * ⌘K palette. Without a trigger, a search button morphs into the palette. A trigger replaces
 * that button: a function receives `open`, and a node renders as given, for use with ⌘K or a
 * controlled `open`. A custom trigger opens the palette from the center of the screen.
 */
export function CommandPalette({
  items,
  onSelect,
  trigger,
  open: openProp,
  onOpenChange,
}: {
  items: readonly PaletteItem[];
  onSelect: (item: PaletteItem) => void;
  trigger?: ReactNode | ((open: () => void) => ReactNode) | undefined;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const [value, setValue] = useState('');
  const defaultTrigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const { radius } = useTheme();
  const morph = trigger === undefined;

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    input.current?.focus();
  }, [open]);

  const select = (item: PaletteItem) => {
    setOpen(false);
    onSelect(item);
  };

  const surface = morph
    ? { layoutId: 'palette-surface' }
    : {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
      };

  return (
    <>
      {typeof trigger === 'function' ? trigger(() => setOpen(true)) : trigger}
      {morph && (
        <div className="h-11 w-full max-w-72">
          {!open && (
            <motion.button
              ref={defaultTrigger}
              layoutId="palette-surface"
              transition={springs.smooth}
              style={{ borderRadius: radius.md }}
              onClick={() => setOpen(true)}
              className="flex h-11 w-full items-center gap-2.5 border border-ui-hair bg-ui-surface pr-2 pl-3.5 text-left text-sm text-ui-ink-soft shadow-ui-sm"
            >
              <Search />
              <span className="flex-1">Search commands…</span>
              <span className="flex gap-1">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </span>
            </motion.button>
          )}
        </div>
      )}
      {createPortal(
        <AnimatePresence
          onExitComplete={() => {
            const target = morph ? defaultTrigger.current : returnFocus.current;
            if (target instanceof HTMLElement) target.focus();
          }}
        >
          {open && (
            <div className="fixed inset-0 z-50 px-3 pt-3 sm:pt-[14vh]">
              <motion.div
                key="scrim"
                className="absolute inset-0 bg-ui-canvas/60 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={springs.smooth}
                onClick={() => setOpen(false)}
              />
              <motion.div
                {...surface}
                transition={springs.smooth}
                style={{ borderRadius: radius.lg }}
                className="relative mx-auto max-w-[560px] overflow-hidden border border-ui-hair bg-ui-surface shadow-ui-lg"
              >
                <motion.div
                  initial={{ opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                  transition={springs.smooth}
                >
                  <Command value={value} onValueChange={setValue} loop label="Command palette">
                    <div className="flex h-13 items-center gap-2.5 border-b border-ui-hair px-4 text-ui-ink-soft">
                      <Search />
                      <Command.Input
                        ref={input}
                        placeholder="Type a command or search…"
                        className="h-full flex-1 bg-transparent text-[15px] text-ui-ink outline-none placeholder:text-ui-ink-soft"
                      />
                      <Kbd>esc</Kbd>
                    </div>
                    <Command.List className="max-h-[min(360px,50vh)] scroll-py-2 overflow-y-auto p-2">
                      <Command.Empty className="py-8 text-center text-sm text-ui-ink-soft">
                        No results.
                      </Command.Empty>
                      {byGroup(items).map(([heading, group]) => (
                        <Command.Group
                          key={heading}
                          heading={heading}
                          className="**:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-2 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:text-ui-ink-soft"
                        >
                          {group.map((item) => {
                            const { label, icon: Icon, keys = [] } = item;
                            const itemValue = item.value ?? label;
                            return (
                              <Command.Item
                                key={itemValue}
                                value={itemValue}
                                keywords={[label]}
                                onSelect={() => select(item)}
                                className="relative flex h-11 cursor-default items-center gap-3 rounded-ui-md px-2.5 text-sm text-ui-ink-soft select-none data-[selected=true]:text-ui-ink"
                              >
                                {value === itemValue && (
                                  <motion.div
                                    layoutId="palette-highlight"
                                    transition={springs.snappy}
                                    className="absolute inset-0 rounded-ui-md bg-ui-raised"
                                  />
                                )}
                                <span className="relative flex flex-1 items-center gap-3">
                                  {Icon && <Icon />}
                                  <span className="flex-1 text-ui-ink">{label}</span>
                                  <span className="flex gap-1">
                                    {keys.map((k, i) => (
                                      <Kbd key={i}>{k}</Kbd>
                                    ))}
                                  </span>
                                </span>
                              </Command.Item>
                            );
                          })}
                        </Command.Group>
                      ))}
                    </Command.List>
                  </Command>
                </motion.div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

const demoItems: PaletteItem[] = [
  { group: 'Navigation', label: 'Go to Dashboard', icon: LayoutGrid, keys: ['G', 'D'] },
  { group: 'Navigation', label: 'Go to Inbox', icon: Inbox, keys: ['G', 'I'] },
  { group: 'Navigation', label: 'Go to Settings', icon: Settings, keys: ['G', 'S'] },
  { group: 'Navigation', label: 'Search docs', icon: BookOpen, keys: ['?'] },
  { group: 'Actions', label: 'New issue', icon: Plus, keys: ['C'] },
  { group: 'Actions', label: 'Invite teammate', icon: UserPlus, keys: ['⌘', 'I'] },
  { group: 'Actions', label: 'Copy link', icon: Link2, keys: ['⌘', 'L'] },
  { group: 'Actions', label: 'Toggle theme', icon: Moon, keys: ['⌘', 'J'] },
  { group: 'Actions', label: 'Log out', icon: LogOut, keys: ['⇧', 'Q'] },
];

export function CommandPaletteDemo() {
  return (
    <CommandPalette
      items={demoItems}
      onSelect={(item) => toast(item.label, { description: 'Ran from the command palette' })}
    />
  );
}
