import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';

type EditorialEntry = { data: { draft: boolean } };
type ImageEntry = EditorialEntry & { id: string; data: { cover?: string | null; brand?: { src: string }; gallery?: { src: string }[] } };
type SourceDocument = { id: string; data: { sourceFile?: string; sourceSha256?: string; sourceBytes?: number } };
export type ImageSection = 'noticias' | 'projetos';
const imageUrl = /^\/imagens\/(noticias|projetos)\/([a-z0-9]+(?:-[a-z0-9]+)*)\.webp$/;

export function selectEditorial<T extends EditorialEntry>(entries: T[], localReview = false): T[] {
  return entries.filter(entry => localReview || !entry.data.draft);
}

export function thumbnailUrl(src: string): string {
  if (!imageUrl.test(src)) throw new Error('Caminho de imagem inválido');
  return src.replace(/\.webp$/, '-640.webp');
}

export function imageFiles(section: ImageSection, entries: ImageEntry[], localReview = false): string[] {
  const files = new Set<string>();
  for (const entry of selectEditorial(entries, localReview)) {
    for (const src of [entry.data.cover, entry.data.brand?.src, ...(entry.data.gallery ?? []).map(image => image.src)]) {
      if (!src) continue;
      const match = imageUrl.exec(src);
      if (!match || match[1] !== section) throw new Error('Caminho de imagem inválido');
      files.add(`${match[2]}.webp`);
      files.add(`${match[2]}-640.webp`);
    }
  }
  return [...files];
}

function readAsset(root: string, path: string): Buffer {
  const base = resolve(root);
  const file = resolve(base, path);
  const rel = relative(base, file);
  if (rel.startsWith('..') || rel.startsWith(sep)) throw new Error('Caminho fora do projeto');
  let current = base;
  for (const part of rel.split(sep)) {
    current = resolve(current, part);
    if (lstatSync(current).isSymbolicLink()) throw new Error('Link simbólico em arquivo migrado');
  }
  if (!lstatSync(file).isFile() || relative(realpathSync(base), realpathSync(file)).startsWith('..'))
    throw new Error('Arquivo migrado inválido');
  return readFileSync(file);
}

export function readImage(section: ImageSection, file: string, root = '.'): Uint8Array<ArrayBuffer> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(file)) throw new Error('Nome de imagem inválido');
  const bytes = readAsset(root, `src/assets/${section}/${file}`);
  if (bytes.subarray(0, 4).toString() !== 'RIFF' || bytes.subarray(8, 12).toString() !== 'WEBP')
    throw new Error('Imagem sem cabeçalho WebP');
  return new Uint8Array(bytes);
}

export function readReviewDocument(document: SourceDocument, root = '.'): Uint8Array<ArrayBuffer> {
  const { sourceFile, sourceSha256, sourceBytes } = document.data;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(document.id) || sourceFile !== `src/assets/documentos/${document.id}.pdf`)
    throw new Error('Caminho do documento inválido');
  const bytes = readAsset(root, sourceFile);
  if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error('Arquivo sem cabeçalho PDF');
  if (bytes.length !== sourceBytes || createHash('sha256').update(bytes).digest('hex') !== sourceSha256)
    throw new Error('Tamanho ou hash do documento divergente');
  return new Uint8Array(bytes);
}

export function documentFileUrl(document: {id: string; data: {draft: boolean; file?: string | null; sourceFile?: string}}, localReview = false): string | undefined {
  if (!document.data.draft && document.data.file) return document.data.file;
  if (localReview && document.data.sourceFile) return `/revisao/arquivos/documentos/${document.id}.pdf`;
  return undefined;
}

export function readLocalSearchFile(path: string, root = '.'): {body: Uint8Array<ArrayBuffer>; type: string} {
  if (path.includes('..') || !/^\/pagefind\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:js|css|json|pagefind|pf_meta|pf_index|pf_filter|pf_fragment)$/i.test(path))
    throw new Error('Caminho de busca local inválido');
  const type=path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : path.endsWith('.json') ? 'application/json' : 'application/octet-stream';
  return {body:new Uint8Array(readAsset(root, `dist${path}`)),type};
}
