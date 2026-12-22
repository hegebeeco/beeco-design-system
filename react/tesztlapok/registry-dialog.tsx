import { useRef, useState } from 'react';
import { Button, DropdownMenu, IcEdit, IcInfo, IcTrash } from '../src';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../registry/beeco/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../registry/beeco/ui/dialog';
import { Case, Grid, mount } from './_keret';

// Mintaadatok. A registry-elemek (registry/beeco/ui) VALÓDI forrása fut; a projektben a Tailwind adja azt a néhány
// elrendező osztályt, amelyet itt, Tailwind nélkül, a lap pótol.
const UTILITIES = `
.fixed { position: fixed } .absolute { position: absolute } .grid { display: grid } .flex { display: flex } .flex-col { flex-direction: column }
.flex-col-reverse { flex-direction: column-reverse } .left-1\\/2 { left: 50% } .top-1\\/2 { top: 50% } .-translate-x-1\\/2 { transform: translate(-50%, -50%) }
.right-3 { right: var(--bc-sp-3) } .top-3 { top: var(--bc-sp-3) } .z-modal { z-index: var(--bc-z-modal) } .gap-3 { gap: var(--bc-sp-3) } .gap-4 { gap: var(--bc-sp-4) }
.p-6 { padding: var(--bc-sp-5) } .pr-10 { padding-right: var(--bc-sp-7) } .max-w-lg { max-width: 32rem } .w-\\[calc\\(100vw-2rem\\)\\] { width: calc(100vw - 2rem) }
.max-h-\\[calc\\(100dvh-2rem\\)\\] { max-height: calc(100dvh - 2rem) } .overflow-y-auto { overflow-y: auto } .rounded-l { border-radius: var(--bc-r-l) }
.border-2 { border: var(--bc-bw-base) solid var(--bc-line) } .bg-surface { background: var(--bc-surface) } .shadow-l { box-shadow: var(--bc-shadow-l) }
.fixed h2, .fixed p { margin: 0 } .text-ink-soft { color: var(--bc-ink-soft) }`;

const openerProps = (id: string) => ({ variant: 'secondary' as const, 'data-open': id });

/** Állapotból nyitott ablak (nincs DialogTrigger) – az esetek többsége a projektekben */
function StateDialog({ id, autoFocusField, onCloseAutoFocus }: { id: string; autoFocusField?: boolean; onCloseAutoFocus?: (e: Event) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button {...openerProps(id)} icon={<IcInfo />} onClick={() => setOpen(true)}>Részletek</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
          <DialogHeader><DialogTitle>Az ötlet részletei</DialogTitle><DialogDescription>Mintaszöveg.</DialogDescription></DialogHeader>
          {autoFocusField && <input className="bc-input" aria-label="Keresés a címkék között" autoFocus />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ConfirmContent({ onConfirm }: { onConfirm?: () => void }) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>Törlöd a sablont?</AlertDialogTitle><AlertDialogDescription>Nem vonható vissza (minta).</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Mégse</AlertDialogCancel><AlertDialogAction onClick={onConfirm}><IcTrash />Törlés</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent>
  );
}

function StateConfirm({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button {...openerProps(id)} icon={<IcTrash />} onClick={() => setOpen(true)}>Törlés…</Button>
      <AlertDialog open={open} onOpenChange={setOpen}><ConfirmContent /></AlertDialog>
    </>
  );
}

/** Két nyitógomb, egy ablak: a másodikból nyitva a másodikra kell visszatérnie */
function TwoOpeners() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button {...openerProps('two-first')} icon={<IcEdit />} onClick={() => setOpen(true)}>Első sor szerkesztése</Button>
      <Button {...openerProps('two-second')} icon={<IcEdit />} onClick={() => setOpen(true)}>Második sor szerkesztése</Button>
      <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>Szerkesztés</DialogTitle><DialogDescription>Mintaszöveg.</DialogDescription></DialogContent></Dialog>
    </>
  );
}

/** Menüpontból, feltételesen felépített megerősítő ablak: a menüpont addigra eltűnik, a menü nyitógombja a cél */
function FromMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <DropdownMenu label="Műveletek" trigger={<Button {...openerProps('menu')}>Műveletek</Button>} items={[{ label: 'Szerkesztés', icon: <IcEdit />, onSelect: () => {} }, { label: 'Törlés', icon: <IcTrash />, danger: true, onSelect: () => setOpen(true) }, { label: 'Továbbiak', items: [{ label: 'Végleges törlés', onSelect: () => setOpen(true) }] }]} />
      {open && <AlertDialog open onOpenChange={setOpen}><ConfirmContent /></AlertDialog>}
    </>
  );
}

function Nested() {
  const [outer, setOuter] = useState(false);
  const [inner, setInner] = useState(false);
  return (
    <>
      <Button {...openerProps('outer')} onClick={() => setOuter(true)}>Külső ablak</Button>
      <Dialog open={outer} onOpenChange={setOuter}>
        <DialogContent>
          <DialogTitle>Külső ablak</DialogTitle><DialogDescription>Mintaszöveg.</DialogDescription>
          <Button {...openerProps('inner')} icon={<IcTrash />} onClick={() => setInner(true)}>Törlés innen…</Button>
          <AlertDialog open={inner} onOpenChange={setInner}><ConfirmContent /></AlertDialog>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Triggerrel: a Radix a triggerre adja vissza a fókuszt, akkor is, ha nyitáskor máshol volt (Safari: a kattintott gomb nem kap fókuszt) */
function WithTrigger() {
  return (
    <>
      <input className="bc-input" aria-label="Másik mező" data-focus="elsewhere" />
      <Dialog>
        <DialogTrigger asChild><Button {...openerProps('trigger')}>Megnyitás triggerrel</Button></DialogTrigger>
        <DialogContent><DialogTitle>Triggerrel nyitva</DialogTitle><DialogDescription>Mintaszöveg.</DialogDescription></DialogContent>
      </Dialog>
    </>
  );
}

/** A hívó saját onCloseAutoFocus-a: a letiltott alapműködést nem írjuk felül; ha nem tilt, a fókusz visszatér */
function CallerHandlers() {
  const target = useRef<HTMLButtonElement>(null);
  const [calls, setCalls] = useState(0);
  return (
    <>
      <StateDialog id="own-target" onCloseAutoFocus={(e) => { e.preventDefault(); target.current?.focus(); }} />
      <Button variant="secondary" ref={target} data-focus="own-target">A hívó saját célja</Button>
      <StateDialog id="own-observer" onCloseAutoFocus={() => setCalls((n) => n + 1)} />
      <p className="tl-out" data-out="calls">hívások: {calls}</p>
    </>
  );
}

/** A megerősítés után az app máshová teszi a fókuszt, illetve eltűnik a nyitó sor */
function AfterConfirm() {
  const [moving, setMoving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [rows, setRows] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <h3 ref={heading} tabIndex={-1} data-focus="heading">Eredmény</h3>
      <Button {...openerProps('moving')} icon={<IcTrash />} onClick={() => setMoving(true)}>Törlés, majd a címre ugrik</Button>
      <AlertDialog open={moving} onOpenChange={setMoving}><ConfirmContent onConfirm={() => requestAnimationFrame(() => heading.current?.focus())} /></AlertDialog>
      {rows > 0 && <Button {...openerProps('removing')} icon={<IcTrash />} onClick={() => setRemoving(true)}>Sor törlése</Button>}
      <AlertDialog open={removing} onOpenChange={setRemoving}><ConfirmContent onConfirm={() => setRows(0)} /></AlertDialog>
      <p className="tl-out" data-out="rows">sorok: {rows}</p>
    </>
  );
}

function Page() {
  return (
    <>
      <style>{UTILITIES}</style>
      <Grid title="Állapotból nyitott ablak (nincs trigger)">
        <Case id="state" title="Gombról nyitva"><StateDialog id="state" /></Case>
        <Case id="autofocus" title="autoFocus mezővel"><StateDialog id="autofocus" autoFocusField /></Case>
        <Case id="confirm" title="Megerősítő ablak"><StateConfirm id="confirm" /></Case>
        <Case id="two" title="Két nyitógomb, egy ablak"><TwoOpeners /></Case>
        <Case id="menu" title="Menüpontból nyitva"><FromMenu /></Case>
        <Case id="nested" title="Ablak az ablakban"><Nested /></Case>
      </Grid>
      <Grid title="Amit nem írunk felül">
        <Case id="trigger" title="DialogTriggerrel"><WithTrigger /></Case>
        <Case id="caller" title="A hívó saját onCloseAutoFocus-a"><CallerHandlers /></Case>
        <Case id="after" title="Az app dönt a fókuszról"><AfterConfirm /></Case>
      </Grid>
    </>
  );
}

mount('Registry – ablakok fókusza', 'A shadcn-registry dialog és alert-dialog eleme: bezárás után a fókusz visszatér oda, ahonnan az ablak nyílt – trigger nélkül is.', <Page />);
