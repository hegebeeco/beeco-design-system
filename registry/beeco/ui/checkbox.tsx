import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import {
  type ComponentPropsWithoutRef,
  type ElementRef,
  forwardRef,
} from 'react';
import { IcMinus, IcOk } from '@beeco/design-system/react';

import { cn } from '@/lib/utils';

/*
 * beeco registry – Checkbox: a shadcn/ui API-ja (MIT, © shadcn) Radix-jelölőnégyzeten, a beeco DS-atom kinézetével:
 * 44 px érintési felület, 22 px látható négyzet, bejelölve erdőzöld + fehér pipa (DS `IcOk`) + kemény árnyék,
 * hibánál (`aria-invalid`) piros keret. A címkét a hívó adja (`<label htmlFor>`).
 */

const Checkbox = forwardRef<
  ElementRef<typeof CheckboxPrimitive.Root>,
  ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  // A gomb maga 44×44 px-es érintési felület (DS: 44 px), negatív margóval, hogy az elrendezésben 22 px-nek számítson;
  // a látható négyzet (22 px, DS-atom: fekete keret, bejelölve erdőzöld + fehér pipa + kemény árnyék) a belső span.
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      'group -m-[11px] inline-grid size-tap shrink-0 place-items-center rounded-m bg-transparent',
      'disabled:cursor-not-allowed',
      className
    )}
    {...props}
  >
    <span
      aria-hidden
      className={cn(
        'grid size-[22px] place-items-center rounded-s border-2 border-line bg-surface',
        'transition-[background-color,box-shadow] duration-fast ease-out',
        'group-data-[state=checked]:bg-c-forest group-data-[state=checked]:shadow-s',
        'group-data-[state=indeterminate]:bg-c-forest group-data-[state=indeterminate]:shadow-s',
        'group-aria-[invalid=true]:border-danger-ink group-aria-[invalid=true]:bg-danger-bg',
        'group-disabled:border-line-soft group-disabled:bg-surface-2 group-disabled:shadow-none',
        // DS-atom: tiltva a bejelölt is halvány (ink-muted), árnyék nélkül – a két feltétel együtt erősebb a fentieknél
        'group-disabled:group-data-[state=checked]:bg-ink-muted group-disabled:group-data-[state=checked]:shadow-none',
        'group-disabled:group-data-[state=indeterminate]:bg-ink-muted group-disabled:group-data-[state=indeterminate]:shadow-none'
      )}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-c-white [&_svg]:size-4">
        {/* Bejelölve pipa, félig jelölve vonal – mint a DS-atomnál */}
        <span className="hidden group-data-[state=checked]:contents">
          <IcOk />
        </span>
        <span className="hidden group-data-[state=indeterminate]:contents">
          <IcMinus />
        </span>
      </CheckboxPrimitive.Indicator>
    </span>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
