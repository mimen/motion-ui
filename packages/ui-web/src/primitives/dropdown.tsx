import { useId, useState, type ComponentType, type ReactElement } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import { Copy, Ellipsis, Link2, Pencil, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cx } from '../cx';
import { springs } from '../springs';
import { iconButton, surface } from './ui';

export type MenuItem = {
  label: string;
  icon: ComponentType;
  onSelect: () => void;
  shortcut?: string | undefined;
  danger?: boolean | undefined;
};

export function DropdownMenu({
  trigger,
  items,
  align = 'end',
}: {
  /** One focusable element; Radix merges its open handler and aria onto it. */
  trigger: ReactElement;
  items: readonly MenuItem[];
  align?: 'start' | 'end' | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const highlightId = useId();

  return (
    <MenuPrimitive.Root open={open} onOpenChange={setOpen}>
      <MenuPrimitive.Trigger asChild>{trigger}</MenuPrimitive.Trigger>
      <AnimatePresence>
        {open && (
          <MenuPrimitive.Portal forceMount>
            <MenuPrimitive.Content forceMount asChild align={align} sideOffset={6}>
              <motion.div
                style={{ transformOrigin: 'var(--radix-dropdown-menu-content-transform-origin)' }}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: springs.snappy }}
                transition={springs.snappy}
                onPointerLeave={() => setActive(null)}
                className={cx(surface, 'z-50 min-w-[220px] rounded-ui-md p-1 outline-none')}
              >
                {items.map(({ label, icon: Icon, onSelect, shortcut, danger }, i) => (
                  <MenuPrimitive.Item
                    key={label}
                    asChild
                    onSelect={onSelect}
                    onFocus={() => setActive(label)}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...springs.snappy, delay: i * 0.025 }}
                      className={cx(
                        'relative flex h-10 cursor-default items-center gap-2.5 px-2.5 text-[15px] outline-none select-none',
                        danger ? 'text-ui-danger' : 'text-ui-ink',
                      )}
                    >
                      {active === label && (
                        <motion.span
                          layoutId={highlightId}
                          transition={springs.snappy}
                          className={cx(
                            'absolute inset-0 rounded-[calc(var(--ui-radius-md)-4px)]',
                            danger ? 'bg-ui-danger/10' : 'bg-ui-raised',
                          )}
                        />
                      )}
                      <span className="relative flex flex-1 items-center gap-2.5">
                        <span className={danger ? undefined : 'text-ui-ink-soft'}>
                          <Icon />
                        </span>
                        <span className="flex-1">{label}</span>
                        {shortcut && (
                          <span className="font-ui-mono text-[12px] text-ui-ink-soft">
                            {shortcut}
                          </span>
                        )}
                      </span>
                    </motion.div>
                  </MenuPrimitive.Item>
                ))}
              </motion.div>
            </MenuPrimitive.Content>
          </MenuPrimitive.Portal>
        )}
      </AnimatePresence>
    </MenuPrimitive.Root>
  );
}

export function DropdownDemo() {
  const done = (title: string) => () => toast(title, { description: 'Sunset Social · Oct 11' });
  const items: MenuItem[] = [
    { label: 'Edit event', icon: Pencil, shortcut: 'E', onSelect: done('Opened the editor') },
    { label: 'Duplicate', icon: Copy, shortcut: '⌘D', onSelect: done('Duplicated as a draft') },
    { label: 'Copy ticket link', icon: Link2, onSelect: done('Link copied') },
    { label: 'Send to promoters', icon: Send, onSelect: done('Sent to 6 promoters') },
    {
      label: 'Cancel event',
      icon: Trash2,
      danger: true,
      onSelect: done('Cancel needs a refund plan'),
    },
  ];

  return (
    <div className="flex w-full max-w-[320px] items-center gap-3 rounded-ui-lg bg-ui-surface p-3 pr-2 shadow-ui-sm">
      <div className="grid size-11 shrink-0 place-items-center rounded-ui-md bg-ui-raised text-center leading-none">
        <span>
          <span className="block font-ui-mono text-[10px] text-ui-danger uppercase">Oct</span>
          <span className="block text-[17px] font-semibold">11</span>
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-medium tracking-[-0.01em]">Sunset Social</div>
        <div className="truncate text-[13px] text-ui-ink-soft">The Observatory · 318 sold</div>
      </div>
      <DropdownMenu
        items={items}
        trigger={
          <button aria-label="Event actions" className={iconButton}>
            <Ellipsis />
          </button>
        }
      />
    </div>
  );
}
