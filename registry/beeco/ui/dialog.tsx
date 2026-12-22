import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
  forwardRef,
} from 'react';

import { IcX, useDialogReturnFocus } from '@beeco/design-system/react';

import { useUiLabels } from '@/lib/ui-labels';
import { cn } from '@/lib/utils';

/*
 * beeco registry – Dialog: a shadcn/ui API-ja (MIT, © shadcn) a beeco DS ablakán (`bc-scrim`, 2 px keret, 12 px sarok,
 * kemény árnyék). Radix-alapú: fókuszcsapda, Esc zár, a cím a képernyőolvasónak. A bezáró gomb neve a
 * `@/lib/ui-labels`-ből jön (a projekt i18n-ből adhatja), vagy a `closeLabel` propból. Bezárás után a fókusz oda tér
 * vissza, ahonnan az ablak nyílt – `DialogTrigger` nélkül, állapotból nyitva is; más célhoz: `onCloseAutoFocus`.
 */

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = forwardRef<
  ElementRef<typeof DialogPrimitive.Overlay>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn('bc-scrim', className)}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

// Csak nyitott ablaknál épül fel, ezért itt jegyezhető meg, honnan nyílt (lásd useDialogReturnFocus)
const DialogSurface = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ onCloseAutoFocus, ...props }, ref) => {
  const returnFocus = useDialogReturnFocus(onCloseAutoFocus);
  return (
    <DialogPrimitive.Content
      ref={ref}
      onCloseAutoFocus={returnFocus}
      {...props}
    />
  );
});
DialogSurface.displayName = 'DialogSurface';

const DialogContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    largeClose?: boolean;
    closeLabel?: string;
    overlayClassName?: string;
  }
>(
  (
    { className, children, largeClose, closeLabel, overlayClassName, ...props },
    ref
  ) => {
    const labels = useUiLabels();
    return (
      <DialogPortal>
        <DialogOverlay className={overlayClassName} />
        <DialogSurface
          ref={ref}
          className={cn(
            // DS-ablak (bc-modal kinézet): 2 px fekete keret, 12 px sarok, kemény árnyék; telefonon 16 px margó marad
            'fixed left-1/2 top-1/2 z-modal grid max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto',
            'rounded-l border-2 border-line bg-surface p-6 text-ink shadow-l',
            className
          )}
          {...props}
        >
          {children}
          <DialogClose
            // a csak ikonos bezáró gombnak mindig legyen neve (képernyőolvasó, axe button-name) – alapból „Bezárás”
            aria-label={closeLabel ?? labels.close}
            className={cn(
              // DS ikongomb (44×44); képen (largeClose) keretes, árnyékos korong, hogy minden háttéren látsszon
              'bc-icon-btn absolute right-3 top-3',
              largeClose && 'border-2 border-line bg-surface shadow-s'
            )}
          >
            <IcX />
          </DialogClose>
        </DialogSurface>
      </DialogPortal>
    );
  }
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1', className)} {...props} />
);
DialogHeader.displayName = 'DialogHeader';

const DialogFooter = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col-reverse gap-3 sm:flex-row sm:justify-end',
      className
    )}
    {...props}
  />
);
DialogFooter.displayName = 'DialogFooter';

const DialogTitle = forwardRef<
  ElementRef<typeof DialogPrimitive.Title>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('pr-10 font-display text-xl text-ink', className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = forwardRef<
  ElementRef<typeof DialogPrimitive.Description>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-s text-ink-soft', className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
