import { getEntry } from 'astro:content';

export async function getInstitute() {
  const institute = await getEntry('configuracao', 'instituto');
  if (!institute || institute.data.draft) throw new Error('Configuração institucional pública ausente');
  return institute.data;
}

export const contactLinks = (e164: string) => ({
  display: e164.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3'),
  telephone: `tel:${e164}`, whatsapp: `https://wa.me/${e164.replace(/\D/g, '')}`,
});
