export const NEWS_PAGE_SIZE = 12;
export const newsPageCount = (count: number) => Math.max(1, Math.ceil(count / NEWS_PAGE_SIZE));

type FeedEntry = {id: string; data: {draft: boolean; title: string; description: string; publishedAt?: string}};
const xml = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

export function buildNewsRss(site: {title:string;description:string;siteUrl:string}, entries: FeedEntry[]): string {
  const origin = new URL(site.siteUrl);
  const items=entries.filter(entry => !entry.data.draft).map(entry => {
    const url=new URL(`/noticias/${encodeURIComponent(entry.id)}/`,origin).href;
    const published=entry.data.publishedAt ? new Date(entry.data.publishedAt).toUTCString() : undefined;
    return `<item><title>${xml(entry.data.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(entry.data.description)}</description>${published ? `<pubDate>${published}</pubDate>` : ''}</item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(site.title)}</title><link>${xml(origin.href)}</link><description>${xml(site.description)}</description><language>pt-BR</language><atom:link href="${xml(new URL('/rss.xml',origin).href)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>\n`;
}
