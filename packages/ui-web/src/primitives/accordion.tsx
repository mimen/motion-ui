import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Accordion as AccordionPrimitive } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { springs } from '../springs';

export type AccordionItem = { value: string; title: string; body: ReactNode };

/** Single-open accordion; tapping the open item closes it. */
export function Accordion({
  items,
  defaultValue = '',
}: {
  items: readonly AccordionItem[];
  defaultValue?: string | undefined;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      value={value}
      onValueChange={setValue}
      className="w-full divide-y divide-ui-hair rounded-ui-lg bg-ui-surface px-4 shadow-ui-sm"
    >
      {items.map((item) => {
        const open = item.value === value;
        return (
          <AccordionPrimitive.Item key={item.value} value={item.value}>
            <AccordionPrimitive.Header>
              <AccordionPrimitive.Trigger className="flex h-12 w-full items-center justify-between gap-3 text-left text-[15px] font-medium tracking-[-0.01em] outline-offset-2">
                {item.title}
                <motion.span
                  className="text-ui-ink-soft"
                  initial={false}
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={springs.smooth}
                >
                  <ChevronDown />
                </motion.span>
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AnimatePresence initial={false}>
              {open && (
                <AccordionPrimitive.Content forceMount asChild>
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={springs.smooth}
                    className="overflow-hidden"
                  >
                    <div className="pb-3.5 text-sm leading-5 text-ui-ink-soft">{item.body}</div>
                  </motion.div>
                </AccordionPrimitive.Content>
              )}
            </AnimatePresence>
          </AccordionPrimitive.Item>
        );
      })}
    </AccordionPrimitive.Root>
  );
}

const faq: AccordionItem[] = [
  {
    value: 'age',
    title: 'Is it 18+ or 21+?',
    body: '21+ with a physical ID. The bar wristband comes with entry, so bring the same ID to the door.',
  },
  {
    value: 'refund',
    title: 'Can I get a refund?',
    body: 'Up to 7 days before the show. After that, transfer your ticket to a friend from the app.',
  },
  {
    value: 'doors',
    title: 'When do doors open?',
    body: 'Doors at 9 PM, headliner at 12:30 AM. Last entry is 1 AM.',
  },
];

export function AccordionDemo() {
  return (
    <div className="w-full max-w-[340px]">
      <Accordion items={faq} defaultValue="refund" />
    </div>
  );
}
