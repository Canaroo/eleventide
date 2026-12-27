import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, current } from '../tools/stamp.mjs';
test('the start screen shows the version in package.json (run npm run stamp)', () => assert.ok(current));
test('sw.js matches the files it caches (run npm run stamp)', () => assert.ok(fresh));
