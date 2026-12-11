import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageSchema, partnershipSchema, documentSchema, instituteSchema, validateRelations, requirePublicEntry } from '../src/lib/schemas.ts';

test('drafts can contain incomplete partnership data, publication cannot', () => {
  assert.equal(partnershipSchema.safeParse({ title: 'Rascunho', description: 'Em revisão', draft: true }).success, true);
  assert.equal(partnershipSchema.safeParse({ title: 'Rascunho', description: 'Em revisão', draft: false }).success, false);
});

test('public documents require a reviewed file and accessible alternative', () => {
  assert.equal(documentSchema.safeParse({title: 'Documento', description: 'Em revisão', draft: true}).success, true);
  assert.equal(documentSchema.safeParse({title: 'Documento', description: 'Em revisão', draft: false, file: '/documentos-publicos/arquivo.pdf'}).success, false);
});

test('official telephone is validated at its single source', () => {
  const data = { title: 'Instituto Fluir', description: 'Institucional', draft: false, telefoneE164: '+55629981532630' };
  assert.equal(instituteSchema.safeParse(data).success, false);
  assert.equal(instituteSchema.safeParse({...data, telefoneE164: '+5562996440254'}).success, true);
});

test('editorial pages are drafts by default', () => {
  assert.equal(pageSchema.parse({ title: 'Página', description: 'Descrição' }).draft, true);
});
test('required static pages cannot render a draft or missing content', () => {
  assert.throws(() => requirePublicEntry({data:{draft:true}}, 'inicio'), /rascunho/);
  assert.throws(() => requirePublicEntry(undefined, 'inicio'), /ausente/);
  const entry = {data:{draft:false}};
  assert.equal(requirePublicEntry(entry, 'inicio'), entry);
});

test('cross references reject nonexistent entities and published links to drafts', () => {
  const project = { id: 'natacao', data: { draft: false, partnerships: ['ausente'] } };
  assert.throws(() => validateRelations({ projetos: [project], parcerias: [], noticias: [], documentos: [] }), /ausente/);
  const draft = { id: 'ausente', data: { draft: true, relatedProjects: [] } };
  assert.throws(() => validateRelations({ projetos: [project], parcerias: [draft], noticias: [], documentos: [] }), /rascunho/);
});

test('approved HTML records do not grant publication of their source PDF', () => {
  const record = { title: 'Documento', description: 'Ficha histórica', draft: false, publication: 'ficha', approved: true };
  assert.equal(documentSchema.safeParse(record).success, true);
  assert.equal(documentSchema.safeParse({ ...record, approved: false }).success, false);
  assert.equal(documentSchema.safeParse({ ...record, file: '/documentos-publicos/arquivo.pdf' }).success, false);
});

test('documentary partnership summary requires evidence and does not imply complete reporting', () => {
  const summary = {
    title: 'Resumo', description: 'Referências verificadas', draft: false, publication: 'resumo',
    signedAt: '2025-12-24', instrumentType: 'Termo de Fomento', instrumentNumber: 'TESTE',
    governmentBody: 'Órgão de teste', officialObject: 'Objeto de teste', verifiedAt: '2026-12-10',
    verificationSource: 'Fonte de teste', sourceUrl: 'https://example.test/instrumento',
    financial: { totalAmount: 100, notes: 'Detalhamento pendente.' },
    accountability: { notes: 'Situação das contas pendente.' },
    teamCompensation: { notes: 'Remuneração ainda não verificada.' },
  };
  assert.equal(partnershipSchema.safeParse(summary).success, true);
  assert.equal(partnershipSchema.safeParse({ ...summary, sourceUrl: undefined }).success, false);
  assert.equal(partnershipSchema.safeParse({ ...summary, publication: 'completa' }).success, false);
});
