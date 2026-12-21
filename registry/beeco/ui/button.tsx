import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

import { cn } from '@/lib/utils';

/*
 * beeco registry – Button: a shadcn/ui API-ja (MIT, © shadcn) a beeco DS `bc-btn` elemén.
 * A kinézet (fekete keret, kemény átlós árnyék, lenyomás, tiltott és töltő állapot) a DS-ből jön; itt csak a változat.
 * shadcn-nevek és beeco-nevek is működnek: default = primary (méz), destructive (piros), outline = secondary,
 * ghost, link (tinta aláhúzás, 44 px), size: default = md, sm, lg, icon.
 */

const buttonVariants = cva('', {
  variants: {
    variant: {
      default: 'bc-btn',
      primary: 'bc-btn',
      secondary: 'bc-btn is-secondary',
      outline: 'bc-btn is-secondary',
      ghost: 'bc-btn is-ghost',
      destructive: 'bc-btn is-danger',
      link: 'bc-link is-standalone',
    },
    size: {
      default: '',
      md: '',
      sm: 'is-sm',
      lg: 'is-lg',
      icon: 'is-icon',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
export type { ButtonProps };
