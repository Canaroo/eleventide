import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
const dir = new URL('../src/', import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith('.js')), src = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
test('every script parses as a module', () => { for (const f of files) { const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: src[f] }); assert.equal(r.status, 0, `${f}: ${r.stderr}`); } });
