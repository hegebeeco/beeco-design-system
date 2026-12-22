// Forgatókönyv – Registry-ablakok: a fókusz bezárás után nem vész el (trigger nélkül sem). Futtatja: tests/check-komponensek.js
const ok = (c, m) => { if (!c) throw new Error(m); };
const until = async (fn, m) => { for (let i = 0; i < 40; i++) { if (await fn()) return; await new Promise((r) => setTimeout(r, 50)); } throw new Error(typeof m === 'function' ? await m() : m); };
export default async function ({ page, t: t0 }) {
  const layers = () => page.locator('[role=dialog],[role=alertdialog]').count();
  const t = (n, fn) => t0(n, async () => { try { await fn(); } finally { for (let i = 0; i < 3 && await page.locator('[role=dialog],[role=alertdialog],[role=menu]').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); } } });
  const opener = (id) => page.locator(`[data-open="${id}"]`);
  const active = () => page.evaluate(() => { const e = document.activeElement; return { id: e?.getAttribute('data-open') || e?.getAttribute('data-focus') || e?.tagName, inLayer: Boolean(e?.closest('[role=dialog],[role=alertdialog]')) }; });
  const out = (id) => page.locator(`[data-out="${id}"]`).innerText();
  // A Radix időzítővel köti be a réteg figyelőit (Esc, kívül kattintás) – a gép ennél gyorsabb lenne a felhasználónál
  const opened = async (n = 1) => { await until(async () => (await layers()) === n && (await active()).inLayer, 'nem nyílt meg, vagy a fókusz nem került az ablakba'); await page.waitForTimeout(150); };
  // Bezárás után a fókusz a várt elemen van, és ott is marad (a visszaadás a bezárás utáni feladatban történik)
  const returnsTo = async (id, n = 0) => {
    await until(async () => (await layers()) === n, 'nem zárt be');
    await until(async () => (await active()).id === id, async () => `a fókusz nem itt van: ${id}, hanem: ${(await active()).id}`);
    await page.waitForTimeout(80); ok((await active()).id === id, `a fókusz elment innen: ${id} → ${(await active()).id}`);
  };

  for (const [name, id] of [['gombról nyitva', 'state'], ['autoFocus mezővel', 'autofocus'], ['megerősítő ablak', 'confirm']]) {
    await t(`${name}: Esc után a fókusz a nyitógombon`, async () => { await opener(id).focus(); await page.keyboard.press('Enter'); await opened(); await page.keyboard.press('Escape'); await returnsTo(id); });
  }
  await t('bezáró gombbal és a Mégse gombbal is visszatér', async () => {
    await opener('state').click(); await opened(); await page.getByRole('button', { name: 'Bezárás' }).click(); await returnsTo('state');
    await opener('confirm').click(); await opened(); await page.getByRole('button', { name: 'Mégse' }).click(); await returnsTo('confirm');
  });
  await t('kívül kattintva is visszatér', async () => { await opener('state').click(); await opened(); await page.mouse.click(5, 5); await returnsTo('state'); });
  await t('két nyitógomb: mindig arra tér vissza, amelyikről nyílt', async () => {
    for (const id of ['two-first', 'two-second', 'two-first']) { await opener(id).click(); await opened(); await page.keyboard.press('Escape'); await returnsTo(id); }
  });
  // Menüben minden lépés után megvárja, hogy a várt menüpont legyen fókuszban
  const onItem = (name) => until(() => page.evaluate((n) => document.activeElement?.getAttribute('role') === 'menuitem' && document.activeElement.textContent.startsWith(n), name), `nem ez a menüpont van fókuszban: ${name}`);
  await t('menüpontból nyitva: a menü nyitógombjára tér vissza', async () => {
    await opener('menu').focus(); await page.keyboard.press('Enter'); await onItem('Szerkesztés'); await page.waitForTimeout(150);
    await page.keyboard.press('ArrowDown'); await onItem('Törlés'); await page.keyboard.press('Enter');
    await opened(); ok((await active()).inLayer, 'a záruló menü elvitte a fókuszt az ablakból');
    await page.keyboard.press('Escape'); await returnsTo('menu');
  });
  await t('almenüpontból nyitva: a legkülső menü nyitógombjára tér vissza', async () => {
    await opener('menu').focus(); await page.keyboard.press('Enter'); await onItem('Szerkesztés'); await page.waitForTimeout(150);
    await page.keyboard.press('End'); await onItem('Továbbiak'); await page.keyboard.press('ArrowRight'); await onItem('Végleges törlés'); await page.waitForTimeout(150);
    await page.keyboard.press('Enter'); await opened(); await page.keyboard.press('Escape'); await returnsTo('menu');
  });
  await t('ablak az ablakban: a belső a belső nyitójára, a külső a külsőre', async () => {
    await opener('outer').click(); await opened(); await opener('inner').click(); await opened(2);
    await page.keyboard.press('Escape'); await returnsTo('inner', 1); await page.keyboard.press('Escape'); await returnsTo('outer');
  });
  await t('DialogTriggerrel: a triggerre tér vissza, akkor is, ha nyitáskor máshol volt a fókusz (Safari)', async () => {
    await opener('trigger').click(); await opened(); await page.keyboard.press('Escape'); await returnsTo('trigger');
    await page.locator('[data-focus="elsewhere"]').focus(); await opener('trigger').evaluate((e) => e.click()); await opened(); await page.keyboard.press('Escape'); await returnsTo('trigger');
  });
  await t('a hívó saját onCloseAutoFocus-a dönt, ha letiltja az alapműködést', async () => { await opener('own-target').click(); await opened(); await page.keyboard.press('Escape'); await returnsTo('own-target'); ok(await page.locator('[data-focus="own-target"]').evaluate((e) => e === document.activeElement), 'nem a hívó célján'); });
  await t('a hívó megfigyelője egyszer fut, és a fókusz ettől még visszatér', async () => {
    ok((await out('calls')) === 'hívások: 0', await out('calls')); await opener('own-observer').click(); await opened(); await page.keyboard.press('Escape'); await returnsTo('own-observer');
    ok((await out('calls')) === 'hívások: 1', await out('calls'));
  });
  await t('ha az app közben máshová tette a fókuszt, nem vesszük el', async () => { await opener('moving').click(); await opened(); await page.getByRole('button', { name: 'Törlés', exact: true }).click(); await returnsTo('heading'); });
  await t('eltűnt nyitó (törölt sor): nincs hiba, az ablak bezár', async () => {
    const errors = []; const onError = (e) => errors.push(e.message); page.on('pageerror', onError);
    await opener('removing').click(); await opened(); await page.getByRole('button', { name: 'Törlés', exact: true }).click(); await until(async () => (await layers()) === 0, 'nem zárt be');
    await page.waitForTimeout(80); page.off('pageerror', onError); ok((await out('rows')) === 'sorok: 0', await out('rows')); ok(!errors.length, errors.join('; '));
  });
}
