import { getEntry, getCollection } from 'astro:content';
import { validateRelations, requirePublicEntry } from './schemas';
import { validatePublicFiles } from './public-files';
import { selectEditorial } from './migrated-assets';
import { selectNews, postType } from './news';

export async function getProjectsForView() {
  return selectEditorial(await getCollection('projetos'), import.meta.env.DEV)
    .sort((a,b) => a.data.title.localeCompare(b.data.title, 'pt-BR'));
}

export async function getPostsForView() {
  return selectEditorial(await getCollection('noticias'), import.meta.env.DEV)
    .sort((a, b) => (b.data.date ?? '').localeCompare(a.data.date ?? ''));
}

export async function getNewsForView() {
  return selectNews(await getPostsForView());
}

export async function getProjectReviewPost(id: string) {
  if (!import.meta.env.DEV) return undefined;
  return (await getPostsForView()).find(entry => entry.data.draft && postType(entry.data) === 'projeto' && entry.data.relatedProjects.includes(id));
}

export async function getDocumentsForView() {
  return selectEditorial(await getCollection('documentos'), import.meta.env.DEV)
    .sort((a, b) => (b.data.referenceYear ?? 0) - (a.data.referenceYear ?? 0) || a.data.title.localeCompare(b.data.title, 'pt-BR'));
}

export async function getTransparencyDocumentsForView() {
  return (await getDocumentsForView()).filter(document => document.data.section === 'transparencia');
}

export async function getCallsForView() {
  return (await getDocumentsForView()).filter(document => document.data.section === 'chamamentos');
}

export async function getPartnershipsForView() {
  return selectEditorial(await getCollection('parcerias'), import.meta.env.DEV)
    .sort((a,b) => (b.data.signedAt ?? '').localeCompare(a.data.signedAt ?? ''));
}

let validation: Promise<void> | undefined;
export async function validateSiteContent() {
  async function run() {
    const [projetos, parcerias, noticias, documentos, paginas, parceiros, indicadores] = await Promise.all([
      getCollection('projetos'), getCollection('parcerias'), getCollection('noticias'), getCollection('documentos'), getCollection('paginas'),
      getCollection('parceiros'), getCollection('indicadores'),
    ]);
    validateRelations({ projetos, parcerias, noticias, documentos, parceiros, indicadores });
    const approvedDocuments = documentos.filter(entry => !entry.data.draft);
    validatePublicFiles('./public', approvedDocuments.flatMap(({ data }) => data.file ? [data.file] : []));
    const institute = await getInstitute();
    if (parcerias.some(entry => !entry.data.draft) && !institute.cnpj) throw new Error('Parceria pública exige CNPJ institucional verificado');
    const routes = new Set(paginas.filter(entry => !entry.data.draft).map(entry => entry.data.route));
    for (const document of approvedDocuments) {
      const alternative = document.data.htmlEquivalentUrl;
      if (alternative && !routes.has(alternative)) throw new Error(`Alternativa HTML inexistente: ${document.id}`);
    }
  }
  if (import.meta.env.DEV) return run();
  return validation ??= run();
}

export async function getInstitute() {
  const institute = await getEntry('configuracao', 'instituto');
  if (!institute || institute.data.draft) throw new Error('Configuração institucional pública ausente');
  return institute.data;
}

export async function getPublicPage(id: string) {
  return requirePublicEntry(await getEntry('paginas', id), id);
}

export const contactLinks = (e164: string) => ({
  display: e164.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3'),
  telephone: `tel:${e164}`, whatsapp: `https://wa.me/${e164.replace(/\D/g, '')}`,
});
