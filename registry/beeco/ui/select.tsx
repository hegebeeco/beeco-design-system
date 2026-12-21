import * as SelectPrimitive from '@radix-ui/react-select';
import {
  type ComponentPropsWithoutRef,
  type ElementRef,
  forwardRef,
} from 'react';
import { IcChevronDown, IcChevronUp, IcOk } from '@beeco/design-system/react';

import { cn } from '@/lib/utils';

/*
 * beeco registry – Select: a shadcn/ui API-ja (MIT, © shadcn) Radix-legördülőn, a beeco DS mezőjének és menüjének
 * kinézetével (`bc-menu`, `bc-menu-item`). Rövid, natív listához a DS `SelectField` (`bc-select`) egyszerűbb.
 */

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const SelectTrigger = forwardRef<
  ElementRef<typeof SelectPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      // a DS mező (bc-select) mintájára: 44 px, vékony fekete keret, fókuszban kemény árnyék
      'flex min-h-tap w-full items-center justify-between gap-2 rounded-s border border-line bg-surface px-3 py-2 text-left text-m text-ink [&>span]:line-clamp-1',
      'data-[placeholder]:text-ink-muted',
      'transition-shadow duration-fast ease-out focus:shadow-s',
      'aria-[invalid=true]:border-danger-ink aria-[invalid=true]:bg-danger-bg',
      'disabled:cursor-not-allowed disabled:border-line-soft disabled:bg-surface-2 disabled:text-ink-muted',
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon className="flex shrink-0 text-ink [&>svg]:size-4">
      <IcChevronDown />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = forwardRef<
  ElementRef<typeof SelectPrimitive.Content>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        'bc-menu relative z-popover overflow-hidden p-0',
        className
      )}
      position={position}
      {...props}
    >
      <SelectPrimitive.ScrollUpButton className="flex h-6 cursor-pointer items-center justify-center bg-surface text-ink">
        <span aria-hidden className="flex [&>svg]:size-3">
          <IcChevronUp />
        </span>
      </SelectPrimitive.ScrollUpButton>
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-y-auto'
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectPrimitive.ScrollDownButton className="flex h-6 cursor-pointer items-center justify-center bg-surface text-ink">
        <span aria-hidden className="flex [&>svg]:size-3">
          <IcChevronDown />
        </span>
      </SelectPrimitive.ScrollDownButton>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectItem = forwardRef<
  ElementRef<typeof SelectPrimitive.Item>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn('bc-menu-item relative w-full pl-8', className)}
    {...props}
  >
    <span className="absolute left-2 flex size-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator className="flex text-success-ink [&>svg]:size-4">
        <IcOk />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectLabel = forwardRef<
  ElementRef<typeof SelectPrimitive.Label>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('bc-menu-label', className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectSeparator = forwardRef<
  ElementRef<typeof SelectPrimitive.Separator>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('bc-menu-sep', className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
};
