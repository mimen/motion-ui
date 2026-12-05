import { useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Calendar, ChevronRight, House, Inbox, Users } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing, plainLink, type RenderLink } from './shared';

export type TreeNode = {
  readonly id: string;
  readonly label: string;
  /** Renders the label as a link. Without one, a leaf is a button that calls onSelect. */
  readonly href?: string | undefined;
  readonly icon?: ReactNode | undefined;
  readonly count?: number | undefined;
  readonly children?: readonly TreeNode[] | undefined;
};

type BranchProps = {
  nodes: readonly TreeNode[];
  depth: number;
  activeId: string | undefined;
  open: ReadonlySet<string>;
  onSelect: ((id: string) => void) | undefined;
  onToggle: (id: string) => void;
  renderLink: RenderLink;
};

const labelClass = cx(
  'relative flex h-[26px] min-w-0 flex-1 items-center gap-2 rounded-ui-md pr-2 text-left',
  focusRing,
);

function Branch({ nodes, depth, activeId, open, onSelect, onToggle, renderLink }: BranchProps) {
  return (
    <ul>
      {nodes.map((node) => {
        const isOpen = open.has(node.id);
        const isActive = activeId === node.id;
        const body = (
          <span className="flex min-w-0 flex-1 items-center gap-2">
            {node.icon && <span className="grid shrink-0 place-items-center">{node.icon}</span>}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.count !== undefined && (
              <Digits
                text={String(node.count)}
                className="font-ui-mono text-[11px] text-ui-ink-soft"
              />
            )}
          </span>
        );
        const className = cx(labelClass, isActive ? 'text-ui-ink' : 'text-ui-ink-soft');
        const style = { paddingLeft: 8 + depth * 14 };
        return (
          <li key={node.id}>
            <div className="relative flex items-center text-[13px] font-medium">
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  transition={springs.smooth}
                  className="absolute inset-0 rounded-ui-md bg-ui-surface shadow-[0_0_0_1px_var(--ui-hair),0_1px_2px_rgb(0_0_0/0.05)]"
                />
              )}
              {depth > 0 && (
                <span
                  aria-hidden
                  className="absolute top-0 bottom-0 w-px bg-ui-hair"
                  style={{ left: depth * 14 - 1 }}
                />
              )}
              {node.href ? (
                renderLink({
                  href: node.href,
                  className,
                  style,
                  'aria-current': isActive ? 'page' : undefined,
                  onClick: () => onSelect?.(node.id),
                  children: body,
                })
              ) : (
                <button
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  // A section with nowhere to go opens instead.
                  onClick={() => (node.children ? onToggle(node.id) : onSelect?.(node.id))}
                  className={className}
                  style={style}
                >
                  {body}
                </button>
              )}
              {node.children && (
                <button
                  type="button"
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${node.label}`}
                  aria-expanded={isOpen}
                  onClick={() => onToggle(node.id)}
                  className={cx(
                    'relative mr-0.5 grid size-[22px] shrink-0 place-items-center rounded-ui-sm text-ui-ink-faint hover:bg-ui-ink/5',
                    focusRing,
                  )}
                >
                  <motion.span
                    aria-hidden
                    animate={{ rotate: isOpen ? 90 : 0 }}
                    transition={springs.snappy}
                    className="grid place-items-center"
                  >
                    <ChevronRight size={13} />
                  </motion.span>
                </button>
              )}
            </div>
            <AnimatePresence initial={false}>
              {node.children && isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={springs.smooth}
                  className="overflow-hidden"
                >
                  <Branch
                    nodes={node.children}
                    depth={depth + 1}
                    activeId={activeId}
                    open={open}
                    onSelect={onSelect}
                    onToggle={onToggle}
                    renderLink={renderLink}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Nested navigation. The label navigates (or selects) and the chevron beside it only expands.
 * Active state is the caller's: pass the current route's node as activeId.
 */
export function SidebarTree({
  nodes,
  activeId,
  onSelect,
  defaultOpen = [],
  renderLink = plainLink,
  label = 'Workspace',
}: {
  nodes: readonly TreeNode[];
  activeId?: string | undefined;
  onSelect?: ((id: string) => void) | undefined;
  defaultOpen?: readonly string[] | undefined;
  renderLink?: RenderLink | undefined;
  label?: string | undefined;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <LayoutGroup id="sidebar-tree">
      <nav aria-label={label} className="w-full">
        <Branch
          nodes={nodes}
          depth={0}
          activeId={activeId}
          open={open}
          onSelect={onSelect}
          onToggle={toggle}
          renderLink={renderLink}
        />
      </nav>
    </LayoutGroup>
  );
}

const tree: readonly TreeNode[] = [
  { id: 'home', label: 'Home', icon: <House size={15} /> },
  { id: 'inbox', label: 'Inbox', icon: <Inbox size={15} />, count: 23 },
  {
    id: 'events',
    label: 'Events',
    icon: <Calendar size={15} />,
    children: [
      { id: 'upcoming', label: 'Upcoming', count: 6 },
      {
        id: 'freakuency',
        label: 'Freakuency 2026',
        children: [
          { id: 'overview', label: 'Overview' },
          { id: 'lineup', label: 'Lineup & bookings' },
          { id: 'promo', label: 'Promo & media' },
        ],
      },
    ],
  },
  { id: 'people', label: 'People', icon: <Users size={15} /> },
];

export function SidebarTreeDemo() {
  const [active, setActive] = useState('promo');
  return (
    <div className="h-[264px] w-full max-w-[248px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-raised p-2">
      <SidebarTree
        nodes={tree}
        activeId={active}
        onSelect={setActive}
        defaultOpen={['events', 'freakuency']}
      />
    </div>
  );
}
