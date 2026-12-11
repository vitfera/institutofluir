import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { imageFiles, readImage, type ImageSection } from '../../../lib/migrated-assets';
import { selectNews } from '../../../lib/news';

export async function getStaticPaths() {
  const localReview = import.meta.env.DEV;
  const [posts, projects] = await Promise.all([getCollection('noticias'), getCollection('projetos')]);
  const groups = [
    { section: 'noticias', entries: localReview ? posts : selectNews(posts) },
    { section: 'projetos', entries: projects },
  ] as const;

  return groups.flatMap(({ section, entries }) =>
    imageFiles(section, entries, localReview).map(file => ({
      params: { section, file: file.slice(0, -5) },
      props: { section },
    })),
  );
}

export const GET: APIRoute<{ section: ImageSection }> = ({ params, props }) =>
  new Response(readImage(props.section, `${params.file}.webp`), {
    headers: { 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff' },
  });
