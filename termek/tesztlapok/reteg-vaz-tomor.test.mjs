const ok = (c, m) => { if (!c) throw new Error(m); };
export default async function ({ page, t }) {
  await t('asztal (egér): tömör sorok, a 11 menüpont és a 3 csoportcím görgetés nélkül elfér', async () => {
    const link = page.getByRole('link', { name: 'Kuponok' });
    const h = (await link.boundingBox()).height;
    ok(h >= 34 && h <= 38, `a menüpont magassága ${h} (36 px várt)`);
    for (const c of ['Kínálatod', 'Tudás és közösség', 'Fiók és segítség']) ok(await page.getByText(c, { exact: true }).count() === 1, `nincs csoportcím: ${c}`);
    const sav = await page.locator('.bc-sidebar-links').evaluate((el) => el.scrollHeight <= el.clientHeight);
    ok(sav, 'a menü görgetni kell 1280×800-on');
  });
  await t('érintés: a 44 px-es érintési felület marad (telefonos fiók)', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    try {
      // 1.41.2: a tömör rács (224 px + 1fr) telefonon nem írhatja felül az egyoszlopos elrendezést
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.bc-shell')).gridTemplateColumns.split(' ').length === 1, null, { timeout: 3000 }).catch(() => {});
      const fo = await page.locator('.bc-main').evaluate((el) => Math.round(el.getBoundingClientRect().width));
      ok(fo >= 380, `telefonon a tartalom ${fo} px széles (a teljes 390 px várt) – a tömör rács felülírja az egyoszlopos elrendezést`);
      await page.getByRole('button', { name: 'Menü megnyitása' }).click(); const d = page.getByRole('dialog'); await d.waitFor();
      const h = (await d.getByRole('link', { name: 'Kuponok' }).boundingBox()).height;
      ok(h >= 44 || !(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), `érintésen ${h} px (≥ 44 várt)`);
      ok(await d.evaluate((el) => el.classList.contains('is-compact')), 'a fiók nem kapta meg a tömör jelölőt');
      await page.keyboard.press('Escape'); await d.waitFor({ state: 'detached' });
    } finally { await page.setViewportSize({ width: 1280, height: 800 }); }
  });
  await t('Javaslat 54: a számláló egy sorban a név mellett, a képernyőolvasó a teljes szöveget kapja', async () => {
    const l = page.getByRole('link', { name: /14 nyitott hibajelentés/ });
    await l.waitFor(); // az előző eset telefonról vált vissza, az oldalsáv csak ezután rajzolódik ki
    ok(await l.count() === 1, 'nincs számlálós menüpont');
    ok((await l.locator('.bc-nav-count > [aria-hidden]').innerText()) === '14', 'nem a szám látszik');
  });
  await t('Javaslat 54: drawer="full" – 390×844-en teljes szélesség, két oszlop, minden pont görgetés nélkül; 320 px-en nem lóg ki', async () => {
    const url = page.url();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url.split(/[?#]/)[0] + '?menu=full');
      await page.getByRole('button', { name: 'Menü megnyitása' }).click(); const d = page.getByRole('dialog'); await d.waitFor();
      ok(await d.evaluate((el) => Math.round(el.offsetWidth)) === 390, 'nem teljes szélességű');
      ok(await d.locator('.bc-nav-list').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length) === 2, 'nem két oszlop');
      ok(await d.locator('.bc-sidebar-links').evaluate((el) => el.scrollHeight <= el.clientHeight + 1), 'görgetni kell');
      ok(await d.locator('.bc-nav-link').evaluateAll((e) => e.every((x) => x.offsetHeight >= 44)), 'kisebb érintési felület 44 px-nél');
      await page.setViewportSize({ width: 320, height: 640 });
      ok(await d.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), '320 px-en vízszintesen kilóg');
      await page.keyboard.press('Escape'); await d.waitFor({ state: 'detached' });
    } finally { await page.setViewportSize({ width: 1280, height: 800 }); await page.goto(url); }
  });
  await t('Javaslat 54: 7, 14 és 120 tételnél egyik menüpont neve sem törik szó közben (340–1280 px)', async () => {
    const url = page.url(), alap = url.split(/[?#]/)[0];
    try {
      for (const open of [7, 14, 120]) for (const width of [340, 350, 360, 375, 390, 412, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`${alap}?menu=full&open=${open}`);
        if (width < 900) { await page.getByRole('button', { name: 'Menü megnyitása' }).click(); await page.getByRole('dialog').waitFor(); }
        const l = page.getByRole('link', { name: new RegExp(`${open} nyitott hibajelentés`) }); await l.waitFor();
        const m = await l.evaluate((a) => { const r = document.createRange(); r.selectNodeContents(a.querySelector('.bc-nav-text')); const n = a.querySelector('.bc-nav-count').getBoundingClientRect(), b = a.getBoundingClientRect(); return { sorok: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, bent: n.right <= b.right && n.bottom <= b.bottom + 1 }; });
        const tort = await page.locator('.bc-nav-text:visible').evaluateAll((e) => e.filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && [...n.data.matchAll(/\S+/g)].some((w) => { const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size > 1; }))).map((x) => x.textContent));
        ok(tort.length === 0, `${open} tétel, ${width} px: szó közben törik: ${tort.join(', ')}`);
        ok(m.sorok === 1, `${open} tétel, ${width} px: a név ${m.sorok} sorban`);
        ok(m.bent, `${open} tétel, ${width} px: a szám kilóg a menüpontból`);
        if (open === 7 && width === 360) { // tartalék: más rendszer szélesebb betűrajza (a CI Linuxa) se törje ketté a nevet
          const t2 = await page.addStyleTag({ content: '.bc-nav-text { letter-spacing: .3px }' });
          const szuk = await page.locator('.bc-nav-text:visible').evaluateAll((e) => e.filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && [...n.data.matchAll(/\S+/g)].some((w) => { const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size > 1; }))).map((x) => x.textContent));
          await t2.evaluate((s) => s.remove());
          ok(szuk.length === 0, `360 px, szélesebb betűrajz: nincs tartalék, szó közben törik: ${szuk.join(', ')}`);
        }
      }
    } finally { await page.setViewportSize({ width: 1280, height: 800 }); await page.goto(url); }
  });
  await t('Javaslat 54: tömör oldalfej – sok műveletnél tördel, a cím egyben marad, semmi nem lóg ki', async () => {
    try {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const f = page.locator('[data-case="fej-tomor"] .bc-page-header');
        const m = await f.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e.querySelector('h1')); return { sorok: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, jobb: Math.max(...[...e.querySelectorAll('button')].map((b) => b.getBoundingClientRect().right)), kilog: document.documentElement.scrollWidth - innerWidth }; });
        ok(m.sorok === 1, `${width} px: a cím ${m.sorok} sorban`); ok(m.jobb <= width && m.kilog <= 0, `${width} px: kilóg (${m.jobb})`);
      }
    } finally { await page.setViewportSize({ width: 1280, height: 800 }); }
  });
}
