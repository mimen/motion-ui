import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Popover } from 'radix-ui';
import { Check } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { Initials, focusRing, people, type Person } from './shared';

const swap = {
  initial: { opacity: 0, filter: 'blur(3px)', y: 4 },
  animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
  exit: { opacity: 0, filter: 'blur(3px)', y: -4 },
  transition: springs.snappy,
};

type Editing<T> =
  | { readOnly: true }
  | { readOnly?: false | undefined; options: readonly Person[]; onChange: (value: T) => void };

/**
 * One owner (`owner`) or several (`owners`, showing up to `max` initials then "+N"). Editable
 * chips open a list to reassign; with several owners each row toggles membership.
 */
export type OwnerChipProps =
  | ({ owner: Person; owners?: never } & Editing<Person>)
  | ({ owners: readonly Person[]; max?: number | undefined; owner?: never } & Editing<
      readonly Person[]
    >);

const chipClass =
  'inline-flex h-6 items-center gap-1.5 overflow-hidden border border-ui-hair bg-ui-surface pr-2 pl-[3px] text-[12.5px] font-medium whitespace-nowrap';

function Stack({ owners, max }: { owners: readonly Person[]; max: number }) {
  const shown = owners.slice(0, max);
  const extra = owners.length - shown.length;
  if (owners.length === 0) return <span className="pl-1 text-ui-ink-faint">Unassigned</span>;
  return (
    <span className="inline-flex items-center">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((p, i) => (
          <motion.span
            key={p.name}
            layout="position"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={springs.snappy}
            // The tone fills are translucent, so an opaque disc keeps overlapped initials legible.
            className={cx(
              'rounded-full bg-ui-surface ring-[1.5px] ring-ui-surface',
              i > 0 && '-ml-[3px]',
            )}
          >
            <Initials person={p} />
          </motion.span>
        ))}
      </AnimatePresence>
      {extra > 0 && (
        <motion.span layout="position" transition={springs.snappy} className="ml-1 font-ui-mono">
          +{extra}
        </motion.span>
      )}
    </span>
  );
}

export function OwnerChip(props: OwnerChipProps) {
  const [open, setOpen] = useState(false);
  const multi = props.owners !== undefined;
  const owners = multi ? props.owners : [props.owner];
  const names = owners.map((p) => p.name).join(', ') || 'none';
  const face: ReactNode = multi ? (
    <Stack owners={props.owners} max={props.max ?? 3} />
  ) : (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={props.owner.name}
        layout="position"
        {...swap}
        className="inline-flex items-center gap-1.5"
      >
        <Initials person={props.owner} />
        {props.owner.name}
      </motion.span>
    </AnimatePresence>
  );

  if (props.readOnly) {
    return (
      <span className={chipClass} style={{ borderRadius: 6 }}>
        <span className="sr-only">{`${multi ? 'Owners' : 'Owner'}: ${names}`}</span>
        <span aria-hidden className="contents">
          {face}
        </span>
      </span>
    );
  }

  const isOwner = (p: Person) => owners.some((o) => o.name === p.name);
  const pick = (p: Person) => {
    if (!multi) {
      props.onChange(p);
      setOpen(false);
      return;
    }
    props.onChange(
      isOwner(p) ? props.owners.filter((o) => o.name !== p.name) : [...props.owners, p],
    );
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <motion.button
          type="button"
          layout
          aria-label={`${multi ? 'Owners' : 'Owner'}: ${names}. Reassign`}
          whileTap={{ scale: 0.96 }}
          transition={springs.smooth}
          style={{ borderRadius: 6 }}
          className={cx(chipClass, 'data-[state=open]:border-ui-ink-faint', focusRing)}
        >
          {face}
        </motion.button>
      </Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content
              forceMount
              asChild
              align="end"
              sideOffset={4}
              collisionPadding={8}
              onCloseAutoFocus={(e) => e.preventDefault()}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                transition={springs.snappy}
                style={{ transformOrigin: 'var(--radix-popover-content-transform-origin)' }}
                className="z-50 w-44 rounded-ui-lg border border-ui-hair bg-ui-surface p-1 font-ui-sans text-ui-ink shadow-ui-lg"
              >
                {props.options.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    {...(multi ? { 'aria-pressed': isOwner(p) } : { 'aria-current': isOwner(p) })}
                    onClick={() => pick(p)}
                    className="flex h-7 w-full items-center gap-2 rounded-ui-md px-1.5 text-left text-[13px] outline-none hover:bg-ui-raised focus-visible:bg-ui-raised"
                  >
                    <Initials person={p} />
                    <span className="flex-1">{p.name}</span>
                    {isOwner(p) && <Check size={14} className="text-ui-ink-soft" />}
                  </button>
                ))}
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}

const tasks = [
  { title: 'Publish the master timeline', owner: 'Pip' },
  { title: 'Get the fire marshal date', owner: 'Moss' },
  { title: 'Settle stage-labor terms', owner: 'Clover' },
  { title: 'Confirm Ziggy Moonpie set time', owner: 'Wren M.' },
];

export function OwnerChipDemo() {
  const [owners, setOwners] = useState<Person[]>(() =>
    tasks.map((t) => people.find((p) => p.name === t.owner) ?? people[0]),
  );
  return (
    <div className="w-full max-w-[340px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface text-[13px]">
      {tasks.map((t, i) => (
        <div
          key={t.title}
          className="flex h-[38px] items-center justify-between gap-3 border-b border-ui-hair px-3 last:border-b-0"
        >
          <span className="min-w-0 truncate">{t.title}</span>
          <OwnerChip
            owner={owners[i] ?? people[0]}
            options={people}
            onChange={(p) => setOwners((all) => all.map((o, j) => (j === i ? p : o)))}
          />
        </div>
      ))}
    </div>
  );
}
