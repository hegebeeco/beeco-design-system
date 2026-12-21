import { type ComponentPropsWithoutRef, forwardRef } from 'react';

import { cn } from '@/lib/utils';

/*
 * beeco registry – Input: a shadcn/ui API-ja (MIT, © shadcn) a beeco DS `bc-input` mezőjén.
 * 44 px magas, fókuszban kemény árnyék, hibánál (`aria-invalid`) piros keret és háttér – mind a DS-ből.
 * Címkét, súgót, számlálót a hívó ad (a DS TextField ezt egyben tudja).
 */

const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn('bc-input', className)}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
