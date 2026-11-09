import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function runSearch(source?: string) {
  const root = mkdtempSync(join(tmpdir(), 'fluir-pagefind-'));
  const binary = join(root, 'pagefind-fixture');
  try {
    if (source) writeFileSync(binary, `#!/usr/bin/env node\n${source}\n`, { mode: 0o700 });
    return spawnSync('npm', ['run', 'build:search'], {
      encoding: 'utf8',
      env: { ...process.env, PAGEFIND_EXTENDED_BINARY_PATH: binary },
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('search build reports the signal instead of silently failing', () => {
  const result = runSearch('process.kill(process.pid, "SIGTERM");');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /SIGTERM/);
});

test('search build reports a failure to launch the executable', () => {
  const result = runSearch();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ENOENT/);
});

test('search build preserves stderr and a nonzero exit code', () => {
  const result = runSearch('console.error("pagefind fixture failed"); process.exit(7);');
  assert.equal(result.status, 7);
  assert.match(result.stderr, /pagefind fixture failed/);
  assert.match(result.stderr, /código 7/);
});
