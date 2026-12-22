import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GLYPHS, motionOf, renderIcon, type StyleId } from '@gr8rstudio/core';
import { file, setup, text } from './browser';
const x = setup();
test('review page: plays, marks, filters, survives reload and exports', async () => {
  const p = await x.page(); await p.goto('/qa'); await p.getByText(`0 of ${GLYPHS.length} reviewed`).waitFor(); await p.getByRole('button', { name: 'Play sound and motion' }).click(); await p.waitForFunction(() => (window as any).__plays === 1);
  await p.getByRole('button', { name: 'Pass all and go to next' }).click(); await p.getByText(`1 of ${GLYPHS.length} reviewed`).waitFor(); await p.getByRole('heading', { name: 'Search', exact: true }).waitFor(); await p.locator('h1').click(); await p.keyboard.press('2'); await p.getByText('1 flagged').waitFor(); await p.keyboard.press('ArrowRight'); await p.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
  await p.goto('/qa'); await p.getByText('1 flagged').waitFor(); await p.getByLabel('Show').selectOption('fail'); await p.getByText('1 of 1', { exact: true }).waitFor(); const d = JSON.parse(text((await file(p, () => p.getByRole('button', { name: 'Export report' }).click())).data)); assert.equal(d.total, GLYPHS.length); assert.deepEqual(d.results.map((r: any) => [r.id, r.sound === 'fail' || r.artwork === 'pass']), [['home', true], ['search', true]]); await p.context().close();
});
test('review page: play through covers one icon per sound', async () => { const p = await x.page(); await p.goto('/qa'); await p.getByLabel('Show').selectOption('sounds'); const n = new Set(GLYPHS.map((g) => g.sound)).size; await p.getByText(`1 of ${n}`, { exact: true }).waitFor(); await p.getByRole('button', { name: 'Play through list' }).click(); await p.waitForFunction(() => (window as any).__plays >= 3, null, { timeout: 9000 }); await p.context().close(); });
test('no console errors', () => assert.deepEqual(x.errors, []));
