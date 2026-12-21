import type { ReactNode } from 'react';
export type FormSectionProps = {
    title: string;
    description?: ReactNode;
    children: ReactNode;
    /** Keretes kártya (a Javaslat 52 előtti kinézet). Alapból keret nélkül: cím, mezők, a szakaszok között halvány vonal. */
    framed?: boolean;
    className?: string;
};
/** FormSection (organizmus): cím + rövid leírás + mezőrács, keret nélkül; hosszú űrlap tagolására (a szakaszokat halvány vonal választja el). */
export declare function FormSection({ title, description, children, framed, className }: FormSectionProps): import("react").JSX.Element;
/** FormActions (molekula): a jobb oldalon a fő művelet, előtte a mégse; telefonon egymás alatt, teljes szélességben. */
export declare function FormActions({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
