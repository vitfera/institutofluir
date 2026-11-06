import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pageSchema, instituteSchema, projectSchema, newsSchema, faqSchema, documentSchema, partnershipSchema, partnerSchema, indicatorSchema } from './lib/schemas';

const loader = (directory: string) => glob({ pattern: '**/*.md', base: `./src/content/${directory}` });
export const collections = {
  configuracao: defineCollection({ loader: loader('configuracao'), schema: instituteSchema }),
  paginas: defineCollection({ loader: loader('paginas'), schema: pageSchema }),
  projetos: defineCollection({ loader: loader('projetos'), schema: projectSchema }),
  noticias: defineCollection({ loader: loader('noticias'), schema: newsSchema }),
  faq: defineCollection({ loader: loader('faq'), schema: faqSchema }),
  documentos: defineCollection({ loader: loader('documentos'), schema: documentSchema }),
  parcerias: defineCollection({ loader: loader('parcerias'), schema: partnershipSchema }),
  parceiros: defineCollection({ loader: loader('parceiros'), schema: partnerSchema }),
  indicadores: defineCollection({ loader: loader('indicadores'), schema: indicatorSchema }),
};
