import type { ReactNode } from 'react';
import { cx } from '../cx';

export type FormSectionProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Keretes kártya (a Javaslat 52 előtti kinézet). Alapból keret nélkül: cím, mezők, a szakaszok között halvány vonal. */
  framed?: boolean;
  className?: string;
};

/** FormSection (organizmus): cím + rövid leírás + mezőrács, keret nélkül; hosszú űrlap tagolására (a szakaszokat halvány vonal választja el). */
export function FormSection({ title, description, children, framed, className }: FormSectionProps) {
  return (
    <section className={cx('bc-card', 'bc-form-section', !framed && 'is-bare', className)} aria-label={title}>
      <h2 className="bc-card-title">{title}</h2>
      {description && <p className="bc-muted" style={{ marginTop: 'calc(-1 * var(--bc-sp-2))' }}>{description}</p>}
      <div className="bc-form-grid">{children}</div>
    </section>
  );
}

/** FormActions (molekula): a jobb oldalon a fő művelet, előtte a mégse; telefonon egymás alatt, teljes szélességben. */
export function FormActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('bc-form-actions', className)}>{children}</div>;
}
