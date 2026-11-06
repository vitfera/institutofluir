import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { newsImageFiles, readNewsImage } from '../../../lib/migrated-assets';

export async function getStaticPaths() {
  const entries=[...await getCollection('noticias'),...await getCollection('projetos')];
  return newsImageFiles(entries, import.meta.env.DEV)
    .map(file => ({params: {file: file.slice(0, -5)}}));
}

export const GET: APIRoute = ({params}) => new Response(readNewsImage(`${params.file}.webp`), {
  headers: {'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff'},
});
