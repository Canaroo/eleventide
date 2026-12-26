import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../tools/stamp.mjs';
test('sw.js matches the files it caches (run npm run stamp)', () => assert.ok(fresh));
