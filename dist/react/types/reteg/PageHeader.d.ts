import { type ReactNode } from 'react';
import { type Crumb } from './Breadcrumbs';
import type { RenderLink } from './NavTabs';
export type PageHeaderProps = {
    /** Az oldal címe (részletoldalon az elem neve: „Méhes Kávézó”) */
    title: ReactNode;
    /** Egy mondat az oldalról (nem kötelező) */
    description?: ReactNode;
    /** Morzsamenü – a mostani oldal az utolsó */
    breadcrumbs?: Crumb[];
    /** Az oldal fő műveletei (legfeljebb 2 gomb; a harmadiktól „⋯” menü – DropdownMenu) */
    actions?: ReactNode;
    /** Az elem még töltődik: a cím helyén csontváz */
    loading?: boolean;
    renderLink?: RenderLink;
    /** A morzsamenü neve (alap: „Hol vagy”) */
    breadcrumbsLabel?: string;
    /**
     * Javaslat 54: 'compact' = telefonon (≤ 640 px) a cím és a műveletek egy sorban, a leírás a cím melletti ⓘ súgóban.
     * A gomb hosszú feliratának elhagyható részét `<span className="bc-hide-phone">` jelöli: „Új <span>partner</span>”.
     */
    phone?: 'default' | 'compact';
    /** A tömör fejléc súgógombjának neve (kétnyelvű appban i18n-ből). Alap: „Súgó: <cím>” */
    helpLabel?: string;
};
/**
 * PageHeader (organizmus, Javaslat 03 – 7A): cím, hely és fő művelet egy blokkban, a tartalom tetején (a fejléc vékony marad).
 * A böngészőfül címéhez: usePageTitle(title).
 */
export declare function PageHeader({ title, description, breadcrumbs, actions, loading, renderLink, breadcrumbsLabel, phone, helpLabel }: PageHeaderProps): import("react").JSX.Element;
/**
 * A böngészőfül címe: „Méhes Kávézó – beeco admin”. Cím nélkül (töltés közben) csak az utótag.
 * Leváláskor visszaállítja az előzőt.
 */
export declare function usePageTitle(title: string | null | undefined, suffix?: string): void;
