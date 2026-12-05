import { Toaster as Sonner, type ToasterProps } from 'sonner';

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-3 rounded-ui-lg bg-ui-ink px-4 py-3 text-sm text-ui-surface shadow-ui-lg',
          title: 'font-medium',
          description: 'text-ui-surface/60',
        },
      }}
      {...props}
    />
  );
}
