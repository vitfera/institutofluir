import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { readReviewDocument } from '../../../../lib/migrated-assets';

export async function getStaticPaths() {
  if (!import.meta.env.DEV) return [];
  return (await getCollection('documentos', ({data}) => Boolean(data.sourceFile)))
    .map(document => ({params: {slug: document.id}, props: {document}}));
}

export const GET: APIRoute = ({props}) => {
  if (!import.meta.env.DEV) return new Response(null, {status: 404});
  const document = props.document as CollectionEntry<'documentos'>;
  return new Response(readReviewDocument(document), {headers: {
    'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${document.id}.pdf"`,
    'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff',
  }});
};
