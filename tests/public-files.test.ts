import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validatePublicFiles } from '../src/lib/public-files.ts';

test('unapproved PDFs and server files cannot enter the published tree', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fluir-public-'));
  try {
    await writeFile(join(root, 'privado.pdf'), '%PDF-1.7');
    assert.throws(() => validatePublicFiles(root, []), /não aprovado/);
    await rm(join(root, 'privado.pdf'));
    await writeFile(join(root, 'config.php'), '<?php');
    assert.throws(() => validatePublicFiles(root, []), /não permitido/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('published documents must exist and have a PDF header', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fluir-public-'));
  try {
    const paths = ['/documentos-publicos/estatuto.pdf'];
    assert.throws(() => validatePublicFiles(root, paths), /ausente/);
    await mkdir(join(root, 'documentos-publicos'));
    await writeFile(join(root, paths[0]!), 'not a PDF');
    assert.throws(() => validatePublicFiles(root, paths), /PDF/);
    await writeFile(join(root, paths[0]!), '%PDF-1.7\nfixture sintética');
    assert.doesNotThrow(() => validatePublicFiles(root, paths));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('symlinks and traversal cannot bypass the public asset boundary', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fluir-public-'));
  try {
    await symlink('/private/tmp', join(root, 'escape'));
    assert.throws(() => validatePublicFiles(root, []), /simbólico/);
    assert.throws(() => validatePublicFiles(root, ['/../fora.pdf']), /inválido/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('the public root itself cannot be a symlink', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fluir-root-'));
  try {
    await mkdir(join(root, 'outside'));
    await writeFile(join(root, 'outside', 'file.txt'), 'fixture');
    await symlink(join(root, 'outside'), join(root, 'public'));
    assert.throws(() => validatePublicFiles(join(root, 'public'), []), /simbólico/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
