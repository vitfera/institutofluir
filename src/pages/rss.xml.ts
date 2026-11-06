import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getInstitute } from '../lib/content';
import { buildNewsRss } from '../lib/news';

export const GET: APIRoute = async () => {
  const institute=await getInstitute();
  const news=(await getCollection('noticias',({data}) => !data.draft)).sort((a,b) => (b.data.publishedAt ?? b.data.date ?? '').localeCompare(a.data.publishedAt ?? a.data.date ?? ''));
  return new Response(buildNewsRss({title:institute.ui.rssTitle,description:institute.ui.newsFeedDescription,siteUrl:institute.siteUrl},news),{
    headers:{'Content-Type':'application/rss+xml; charset=utf-8'},
  });
};
