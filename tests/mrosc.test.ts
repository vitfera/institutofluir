import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentSchema, partnershipSchema, validateRelations } from '../src/lib/schemas.ts';

// Dados inteiramente sintéticos, exclusivos para validar regras de publicação.
const fixture = () => ({
  title: 'Parceria sintética de teste', description: 'Fixture sem relação com o Instituto', draft: false,
  signedAt: '2026-01-10', instrumentType: 'Termo de teste', instrumentNumber: 'TESTE',
  governmentBody: 'Órgão sintético', officialObject: 'Objeto sintético exclusivo do teste',
  financial: { totalAmount: 100, releasedStatus: 'com-liberacoes', releases: [{date: '2026-02-01', amount: 50, source: 'Fonte sintética'}], notes: 'Situação sintética conferida' },
  accountability: { applicability: 'aplicavel', status: 'apresentada', expectedSubmissionDate: '2026-06-01', submittedAt: '2026-05-30', analysisDeadline: '2026-08-01' },
  teamCompensation: { applicability: 'nao-aplicavel', notes: 'Justificativa sintética' },
  verifiedAt: '2026-03-01', verificationSource: 'Documento sintético',
});

test('parceria sintética completa pode ser publicada sem confundir global e liberado', () => {
  const parsed = partnershipSchema.parse(fixture());
  assert.equal(parsed.financial.totalAmount, 100);
  assert.equal(parsed.financial.releases[0].amount, 50);
});
test('valor liberado exige fonte e data válidas', () => {
  const data = fixture(); data.financial.releases[0].source = '';
  assert.equal(partnershipSchema.safeParse(data).success, false);
});
test('situação sem liberação não pode carregar repasse', () => {
  const data = fixture(); data.financial.releasedStatus = 'sem-liberacao-confirmada';
  assert.equal(partnershipSchema.safeParse(data).success, false);
});
test('prestação de contas concluída exige resultado conclusivo', () => {
  const data = fixture(); data.accountability.status = 'aprovada';
  assert.equal(partnershipSchema.safeParse(data).success, false);
});
test('não aplicabilidade não aceita justificativa somente em branco', () => {
  const data = fixture(); data.teamCompensation.notes = '   ';
  assert.equal(partnershipSchema.safeParse(data).success, false);
});
test('equipe não aplicável não pode esconder valores e funções preenchidos', () => {
  const data = { ...fixture(), teamCompensation: { applicability: 'nao-aplicavel', notes: 'Fixture', totalAmount: 100, roles: [{ role: 'Função de teste', amount: 100 }] } };
  assert.equal(partnershipSchema.safeParse(data).success, false);
});
test('alternativa de documento deve ser rota interna, nunca URL protocol-relative', () => {
  assert.equal(documentSchema.safeParse({
    title: 'Documento sintético', description: 'Fixture', draft: false,
    file: '/documentos-publicos/teste.pdf', approved: true,
    privacyReviewedAt: '2026-01-01', accessibilityReviewedAt: '2026-01-01',
    accessiblePdf: false, htmlEquivalentUrl: '//example.invalid/arquivo',
  }).success, false);
});
test('documento público não pode relacionar projeto em rascunho', () => {
  assert.throws(() => validateRelations({
    projetos: [{ id: 'teste', data: { draft: true, partnerships: [] } }],
    documentos: [{ id: 'documento', data: { draft: false, relatedProjects: ['teste'] } }],
    parcerias: [], noticias: [],
  }), /rascunho/);
});
