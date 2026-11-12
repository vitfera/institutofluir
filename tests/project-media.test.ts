import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectMedia } from '../src/lib/project-media';

const photo = (id: string) => ({ src: `/imagens/noticias/${id}.webp`, alt: `Imagem ${id}`, width: 1280, height: 960 });
const image = photo('wp-1');
const project = { id: 'projeto', data: { draft: false, gallery: [], gallerySources: ['noticia'] } };
const related = {
  id: 'noticia',
  data: { draft: true, relatedProjects: ['projeto'], cover: image.src, coverAlt: image.alt,
    coverWidth: image.width, coverHeight: image.height, gallery: [image, photo('wp-2')] },
};

test('mídia de notícias em rascunho só entra na galeria durante a revisão local', () => {
  assert.deepEqual(projectMedia(project, [related]), { cover: undefined, gallery: [] });
  assert.deepEqual(projectMedia(project, [related], true), { cover: image, gallery: [image, photo('wp-2')] });
});

test('capa e galeria próprias prevalecem sobre as imagens relacionadas', () => {
  const own = photo('wp-3');
  const curated = { ...project, data: { ...project.data, cover: own.src, coverAlt: own.alt,
    coverWidth: own.width, coverHeight: own.height, gallery: [own] } };
  assert.deepEqual(projectMedia(curated, [related], true), { cover: own, gallery: [own] });
  assert.deepEqual(projectMedia({ ...project, data: { ...project.data, gallery: [own] } }, [related], true), { cover: own, gallery: [own] });
});

test('galeria ignora projetos em rascunho no build e imagens sem vínculo com o projeto', () => {
  assert.deepEqual(projectMedia({ ...project, data: { ...project.data, draft: true, gallery: [image] } }, [], false), { cover: undefined, gallery: [] });
  assert.deepEqual(projectMedia(project, [{ id: related.id, data: { ...related.data, draft: false, relatedProjects: ['outro'] } }], true), { cover: undefined, gallery: [] });
});

test('galeria usa somente as fontes selecionadas no Markdown, sem incluir capas ilustrativas de outras matérias', () => {
  const illustration = { id: 'ilustracao', data: { ...related.data, cover: photo('wp-9').src, gallery: [] } };
  assert.deepEqual(projectMedia(project, [related, illustration], true).gallery, [image, photo('wp-2')]);
  assert.deepEqual(projectMedia({ ...project, data: { ...project.data, gallerySources: [] } }, [related], true).gallery, []);
});
