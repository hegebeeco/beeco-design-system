// Javaslat 03 – Rétegek és navigáció (jóváhagyva 2026-10-01): javaslatok/03-reteg.html
export { Modal, ModalCancel, type ModalProps } from './Modal';
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';
export { TypeToConfirm, type TypeToConfirmProps } from './TypeToConfirm';
export { Drawer, type DrawerProps } from './Drawer';
export { useLayerClose } from './guard';
// Javaslat 53: a shadcn-registry ablakai – bezárás után a fókusz trigger nélkül is visszatér
export { useDialogReturnFocus } from './focus';
export { useQueryParam } from './useQueryParam';
export { TooltipIconButton, type TooltipIconButtonProps } from './Tooltip';
export { DropdownMenu, type DropdownMenuProps, type MenuItem, type MenuEntry } from './DropdownMenu';
export { RowActions, MoreIcon, type RowAction, type RowActionsProps } from './RowActions';
export { Tabs, TabCount, type TabsProps, type TabItem } from './Tabs';
export { SectionSwitch, type SectionSwitchProps, type SectionSwitchItem } from './SectionSwitch';
export { NavTabs, type NavTabsProps, type NavTabItem, type RenderLink, type LinkRenderProps } from './NavTabs';
export { Accordion, type AccordionProps, type AccordionItem } from './Accordion';
export { Breadcrumbs, type BreadcrumbsProps, type Crumb } from './Breadcrumbs';
export { PageHeader, usePageTitle, type PageHeaderProps } from './PageHeader';
export { Toaster, type ToasterProps } from './Toaster';
export { notify, type ToastOptions, type ToastAction, type ToastKind } from './notify';
export { AppShell, APP_SHELL_LABELS_HU, type AppShellProps, type AppShellLabels, type NavGroup, type NavItem } from './AppShell';
export { StageDialog, type StageDialogProps } from './StageDialog';
// Javaslat 20: az AppShell menüállapota projekt-hookként (telefonos fiók bezárása/nyitása, keskeny / becsukott nézet)
export { useShellNav, type ShellNavState } from './shellNav';
// Javaslat 20: ⌘K / Ctrl+K kereső-paletta
export { CommandPalette, COMMAND_PALETTE_LABELS_HU, commandHotkeyLabel, useCommandHotkey, type CommandPaletteProps, type CommandPaletteLabels, type CommandItem, type CommandGroup } from './CommandPalette';
