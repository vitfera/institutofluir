import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectMedia } from '../src/lib/project-media';

const cover = { src: '/imagens/projetos/capa.webp', alt: 'Capa', width: 1280, height: 960 };
const photo = { ...cover, src: '/imagens/projetos/galeria.webp', alt: 'Foto da galeria' };
const project = { draft: false, gallery: [] };
const withCover = {
  ...project,
  cover: cover.src,
  coverAlt: cover.alt,
  coverWidth: cover.width,
  coverHeight: cover.height,
};

test('project media comes from its own cover and gallery', () => {
  assert.deepEqual(projectMedia(project), { cover: undefined, gallery: [] });
  assert.deepEqual(projectMedia(withCover), { cover, gallery: [cover] });
  assert.deepEqual(projectMedia({ ...project, gallery: [photo] }), { cover: photo, gallery: [photo] });
  assert.deepEqual(projectMedia({ ...withCover, gallery: [photo, photo] }), { cover, gallery: [photo] });
});

test('project media from drafts is only visible during local review', () => {
  const draft = { ...withCover, draft: true };
  assert.deepEqual(projectMedia(draft), { cover: undefined, gallery: [] });
  assert.deepEqual(projectMedia(draft, true), { cover, gallery: [cover] });
});
