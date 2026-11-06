import { defineMiddleware } from 'astro:middleware';
import { readLocalSearchFile } from './lib/migrated-assets';

// Development reuses the last static build's public index. Draft content is
// displayed for review, but is never added to that index.
export const onRequest = defineMiddleware((context, next) => {
  if (import.meta.env.DEV && context.url.pathname.startsWith('/pagefind/')) {
    try {
      const file=readLocalSearchFile(context.url.pathname);
      return new Response(file.body,{headers:{
        'Content-Type':file.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow',
      }});
    } catch {
      return new Response(null,{status:404});
    }
  }
  return next();
});
