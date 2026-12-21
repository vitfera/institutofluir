import { z } from 'zod';
import { postType } from './news';

const text = z.string().trim().min(1);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use AAAA-MM-DD').refine((v) => Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v, 'Data inválida');
const maybeDate = date.nullish();
const ids = z.array(text).default([]);
const applicability = z.enum(['a-verificar', 'aplicavel', 'nao-aplicavel']);
export function requirePublicEntry<T extends { data: { draft: boolean } }>(entry: T | undefined, id: string): T {
  if (!entry) throw new Error(`Conteúdo obrigatório ausente: ${id}`);
  if (entry.data.draft) throw new Error(`Conteúdo obrigatório em rascunho: ${id}`);
  return entry;
}
const base = z.object({
  title: text, description: text, draft: z.boolean().default(true),
  sourceUrl: z.url().optional(), wordpressId: z.string().optional(),
  date: z.string().nullish(), sourceDate: z.string().nullish(), updatedAt: maybeDate,
});

const projectImage = /^\/imagens\/projetos\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;

export const pageSchema = base.extend({
  route: z.string().optional(),
  eyebrow: z.string().optional(),
  photos: z.object({
    project: text,
    sources: z.array(z.string().regex(projectImage)).min(1).max(2),
  }).optional(),
  team: z.array(z.object({
    name: text,
    role: text.optional(),
    biography: text.optional(),
    photo: z.string().regex(/^\/imagens\/equipe\/[a-z0-9-]+\.webp$/).optional(),
  })).min(1).optional(),
});
export const instituteSchema = base.extend({
  telefoneE164: z.literal('+5562996440254'), email: z.email().optional(),
  cnpj: z.literal('45.574.799/0001-68').optional(),
  siteUrl: z.url().default('https://institutofluir.org.br'),
  ui: z.record(z.string(), z.string()).default({}),
  navigation: z.array(z.object({ label: text, href: text })).default([]),
  institutionalLinks: z.array(z.object({ label: text, href: text })).default([]),
  homeHeroSources: z.array(text).max(2).default([]),
  homeHeroPhoto: z.string().regex(projectImage).optional(),
  homeParticipationPhoto: z.string().regex(projectImage).optional(),
  homeProjectHighlights: z.array(z.object({
    project: text,
    photo: z.string().regex(projectImage).optional(),
    accent: z.enum(['orange', 'teal']),
    description: text.optional(),
  })).max(2).optional(),
  socialLinks: z.array(z.object({label:text,href:z.url().refine(value => value.startsWith('https://'),'Use HTTPS'),icon:z.enum(['instagram','linkedin'])})).default([]),
  areas: z.array(z.object({ title: text, description: text })).default([]),
});
export const projectSchema = base.extend({
  area: text, status: z.enum(['institucional', 'em-planejamento', 'em-execucao', 'concluido']).default('institucional'),
  city: text.optional(), dateStart: maybeDate, dateEnd: maybeDate,
  featured: z.boolean().default(false), partnerships: ids, indicators: ids,
  accent: z.enum(['navy', 'orange', 'teal']).default('navy'),
  brand: z.object({
    src: z.string().regex(projectImage),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }).optional(),
  cover: z.string().nullable().optional(), coverAlt: z.string().optional(),
  coverWidth: z.number().int().positive().optional(), coverHeight: z.number().int().positive().optional(),
  gallery: z.array(z.object({ src: z.string().regex(projectImage), alt: text, width:z.number().int().positive(), height:z.number().int().positive() })).default([]),
}).superRefine((data,ctx) => {
  if (data.cover && (!projectImage.test(data.cover) || !data.coverAlt || !data.coverWidth || !data.coverHeight))
    ctx.addIssue({code:'custom',message:'Capa do projeto exige imagem local, descrição e dimensões',path:['cover']});
});
export const newsSchema = base.extend({
  editorialType: z.enum(['noticia','projeto','edital']).default('noticia'),
  categorySlugs: ids,
  publishedAt: z.iso.datetime().optional(),
  categories: ids, category: z.string().optional(), summary: z.string().optional(),
  relatedProjects: ids, relatedPartnerships: ids, publicDocumentIds: ids,
  cover: z.string().regex(/^\/imagens\/noticias\/[a-z0-9-]+\.webp$/).nullable().optional(),
  coverAlt: text.optional(), coverWidth: z.number().int().positive().optional(), coverHeight: z.number().int().positive().optional(),
  gallery: z.array(z.object({src: z.string().regex(/^\/imagens\/noticias\/[a-z0-9-]+\.webp$/), alt: text, width: z.number().int().positive(), height: z.number().int().positive()})).default([]),
}).superRefine((data, ctx) => {
  if (data.editorialType !== postType(data))
    ctx.addIssue({code:'custom',message:'Categoria de projeto/edital deve corresponder ao tipo editorial',path:['editorialType']});
  if (data.cover && (!data.coverAlt || !data.coverWidth || !data.coverHeight))
    ctx.addIssue({code:'custom',message:'Capa exige descrição e dimensões',path:['cover']});
});
export const faqSchema = base;

export const partnerSchema = base.extend({
  category: z.enum(['cooperacao','apoio','patrocinio','realizacao','orgao-publico']).default('cooperacao'),
  website: z.url().refine(value => /^https?:\/\//.test(value),'Use site HTTP/HTTPS').optional(),
  relatedProjects: ids, verifiedAt: maybeDate, verificationSource: text.nullish(),
}).superRefine((data,ctx) => {
  if (!data.draft && (!data.verifiedAt || !data.verificationSource))
    ctx.addIssue({code:'custom',message:'Parceiro publicado exige fonte e conferência do vínculo'});
});

export const indicatorSchema = base.extend({
  measure: z.enum(['meta','realizado']), value: z.number().nonnegative().nullish(),
  unit: text.nullish(), periodStart: maybeDate, periodEnd: maybeDate,
  relatedProjects: ids, verifiedAt: maybeDate, verificationSource: text.nullish(),
}).superRefine((data,ctx) => {
  if (data.draft) return;
  if (data.value == null || !data.unit || !data.periodStart || !data.periodEnd || !data.relatedProjects.length || !data.verifiedAt || !data.verificationSource)
    ctx.addIssue({code:'custom',message:'Indicador publicado exige valor, unidade, período, projeto e fonte verificada'});
  if (data.periodStart && data.periodEnd && data.periodEnd < data.periodStart)
    ctx.addIssue({code:'custom',message:'Período do indicador termina antes de começar'});
});

export const documentSchema = base.extend({
  section: z.enum(['transparencia', 'chamamentos']).default('transparencia'),
  kind: z.string().default('institucional'), referenceYear: z.number().int().nullish(),
  publication: z.enum(['pdf', 'ficha']).default('pdf'),
  file: z.string().nullable().optional(), publicationDate: maybeDate,
  sourceFile: z.string().regex(/^src\/assets\/documentos\/[a-z0-9-]+\.pdf$/).optional(),
  sourceSha256: z.string().regex(/^[a-f0-9]{64}$/).optional(), sourceBytes: z.number().int().positive().optional(),
  sourceVariant: z.enum(['original','consulta-saneada']).default('original'),
  sourceOriginalSha256: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  relatedProjects: ids, relatedPartnerships: ids, keywords: ids,
  approved: z.boolean().default(false), privacyReviewedAt: maybeDate,
  accessibilityReviewedAt: maybeDate, accessiblePdf: z.boolean().default(false),
  htmlEquivalentUrl: z.string().nullish(), previousUrl: z.url().optional(),
}).superRefine((data, ctx) => {
  if (data.draft) return;
  if (data.publication === 'ficha') {
    if (!data.approved || data.file)
      ctx.addIssue({ code: 'custom', message: 'Ficha pública exige aprovação e não pode liberar PDF sem revisão' });
    return;
  }
  if (!data.file?.match(/^\/documentos-publicos\/[a-z0-9/-]+\.pdf$/) || data.file.includes('..'))
    ctx.addIssue({ code: 'custom', message: 'Documento publicado exige PDF público com caminho seguro', path: ['file'] });
  if (!data.approved || !data.privacyReviewedAt || !data.accessibilityReviewedAt)
    ctx.addIssue({ code: 'custom', message: 'Documento publicado exige aprovação e revisões de privacidade e acessibilidade' });
  if (!data.accessiblePdf && !/^\/(?!\/)[a-z0-9/-]*$/i.test(data.htmlEquivalentUrl ?? ''))
    ctx.addIssue({ code: 'custom', message: 'PDF sem acessibilidade confirmada exige alternativa HTML' });
});

export const partnershipSchema = base.extend({
  publication: z.enum(['completa', 'resumo']).default('completa'),
  signedAt: maybeDate, dateStart: maybeDate, dateEnd: maybeDate,
  instrumentType: text.nullish(), instrumentNumber: text.nullish(),
  governmentBody: text.nullish(), officialObject: text.nullish(),
  financial: z.object({
    totalAmount: z.number().nonnegative().nullish(),
    releasedStatus: z.enum(['a-verificar', 'sem-liberacao-confirmada', 'com-liberacoes']).default('a-verificar'),
    releases: z.array(z.object({ date, amount: z.number().nonnegative(), source: text })).default([]),
    notes: z.string().trim().optional(),
  }).default({ releasedStatus: 'a-verificar', releases: [] }),
  accountability: z.object({
    applicability: applicability.default('a-verificar'),
    status: z.enum(['a-verificar', 'nao-iniciada', 'em-elaboracao', 'apresentada', 'em-analise', 'aprovada', 'rejeitada', 'nao-aplicavel']).default('a-verificar'),
    expectedSubmissionDate: maybeDate, submittedAt: maybeDate,
    analysisDeadline: maybeDate, conclusion: z.string().trim().nullish(), notes: z.string().trim().optional(),
  }).default({ applicability: 'a-verificar', status: 'a-verificar' }),
  teamCompensation: z.object({
    applicability: applicability.default('a-verificar'), fiscalYear: z.number().int().nullish(),
    totalAmount: z.number().nonnegative().nullish(),
    roles: z.array(z.object({ role: text, amount: z.number().nonnegative() })).default([]),
    notes: z.string().trim().optional(),
  }).default({ applicability: 'a-verificar', roles: [] }),
  relatedProjects: ids, publicDocumentIds: ids,
  verifiedAt: maybeDate, verificationSource: text.nullish(),
}).superRefine((d, ctx) => {
  if (d.draft) return;
  const issue = (message: string) => ctx.addIssue({ code: 'custom', message });
  if (!d.signedAt || !d.instrumentType || !d.instrumentNumber || !d.governmentBody || !d.officialObject || !d.verifiedAt || !d.verificationSource)
    issue('Parceria publicada exige instrumento, órgão, assinatura, objeto e verificação documental');
  if (d.financial.releasedStatus === 'com-liberacoes' && !d.financial.releases.length)
    issue('Liberações declaradas exigem lançamentos com data, valor e fonte');
  if (d.financial.releasedStatus === 'sem-liberacao-confirmada' && d.financial.releases.length)
    issue('Situação financeira incompatível com liberações registradas');
  if (d.dateStart && d.dateEnd && d.dateEnd < d.dateStart) issue('Vigência final anterior à inicial');
  if (d.publication === 'resumo') {
    if (!d.sourceUrl || d.financial.totalAmount == null || !d.financial.notes || !d.accountability.notes || !d.teamCompensation.notes)
      issue('Resumo público exige fonte, valor global e explicação dos dados de execução ainda não verificados');
    return;
  }
  if (d.financial.totalAmount == null || d.financial.releasedStatus === 'a-verificar' || !d.financial.notes)
    issue('Parceria publicada exige situação financeira verificada, valor global e fonte/contexto');
  const a = d.accountability;
  if (a.applicability === 'a-verificar' || a.status === 'a-verificar') issue('Prestação de contas exige aplicabilidade e situação verificadas');
  if (a.applicability === 'nao-aplicavel' && (!a.notes || a.status !== 'nao-aplicavel')) issue('Não aplicabilidade das contas exige justificativa');
  if (a.applicability === 'nao-aplicavel' && (a.expectedSubmissionDate || a.submittedAt || a.analysisDeadline || a.conclusion)) issue('Contas não aplicáveis não podem ocultar datas ou resultado preenchidos');
  if (a.applicability === 'aplicavel' && (!a.expectedSubmissionDate || a.status === 'nao-aplicavel')) issue('Prestação de contas aplicável exige data prevista');
  if (['apresentada', 'em-analise', 'aprovada', 'rejeitada'].includes(a.status) && (!a.submittedAt || !a.analysisDeadline)) issue('Contas apresentadas exigem data efetiva e prazo de análise');
  if (['aprovada', 'rejeitada'].includes(a.status) && !a.conclusion) issue('Contas concluídas exigem resultado conclusivo');
  const t = d.teamCompensation;
  if (t.applicability === 'a-verificar') issue('Remuneração de equipe exige aplicabilidade verificada');
  if (t.applicability === 'nao-aplicavel' && !t.notes) issue('Não aplicabilidade da remuneração exige justificativa');
  if (t.applicability === 'nao-aplicavel' && (t.totalAmount != null || t.roles.length)) issue('Equipe não aplicável não pode ocultar remuneração ou funções');
  if (t.applicability === 'aplicavel' && (!t.fiscalYear || t.totalAmount == null || !t.roles.length)) issue('Equipe remunerada exige exercício, total, funções e remunerações');
});

type RelationEntry = { id: string; data: { draft: boolean; partnerships?: string[]; indicators?: string[]; relatedProjects?: string[]; relatedPartnerships?: string[]; publicDocumentIds?: string[] } };
type Relations = { projetos: RelationEntry[]; parcerias: RelationEntry[]; noticias: RelationEntry[]; documentos: RelationEntry[]; parceiros?: RelationEntry[]; indicadores?: RelationEntry[] };
export function validateRelations(collections: Relations): void {
  const maps = Object.fromEntries(Object.entries(collections).map(([key, entries]) => [key, new Map(entries.map((e) => [e.id, e]))]));
  const fields = { partnerships: 'parcerias', relatedPartnerships: 'parcerias', relatedProjects: 'projetos', publicDocumentIds: 'documentos', indicators:'indicadores' } as const;
  for (const entries of Object.values(collections)) for (const entry of entries)
    for (const [field, collection] of Object.entries(fields))
      for (const id of entry.data[field as keyof typeof fields] ?? []) {
        const target = maps[collection]?.get(id);
        if (!target) throw new Error(`${entry.id}: relação ausente ${collection}/${id}`);
        if (!entry.data.draft && target.data.draft) throw new Error(`${entry.id}: referência pública a rascunho ${collection}/${id}`);
      }
}
