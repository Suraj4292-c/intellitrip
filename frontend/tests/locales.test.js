import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import hi from '../src/locales/hi.json';
import mr from '../src/locales/mr.json';

/** Every text passed straight to t() outside the English-only admin area. */
const used = readdirSync('src', { recursive: true })
  .filter((f) => f.endsWith('.jsx') && !f.includes('admin'))
  .flatMap((f) => [...readFileSync(join('src', f), 'utf8').matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replaceAll("\\'", "'")));

test.each([['Hindi', hi], ['Marathi', mr]])('%s covers every text in the interface', (_, texts) => {
  expect(used.length).toBeGreaterThan(200);
  expect(used.filter((text) => !(text in texts))).toEqual([]);
});
