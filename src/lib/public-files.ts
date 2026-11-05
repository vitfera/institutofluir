import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, relative, extname } from 'node:path';

export function validatePublicFiles(directory: string, documents: string[]): void {
  const root = resolve(directory);
  if (existsSync(root) && lstatSync(root).isSymbolicLink()) throw new Error('Raiz public não pode ser link simbólico');
  const approved = new Set(documents);
  for (const path of documents) {
    if (!/^\/documentos-publicos\/[a-z0-9/-]+\.pdf$/.test(path) || path.includes('..')) throw new Error('Caminho de documento inválido');
    const file = resolve(root, `.${path}`);
    if (!existsSync(file)) throw new Error(`Documento público ausente: ${path}`);
    if (relative(realpathSync(root), realpathSync(file)).startsWith('..')) throw new Error(`Link simbólico fora de public: ${path}`);
    if (lstatSync(file).isSymbolicLink()) throw new Error(`Link simbólico não permitido: ${path}`);
    if (readFileSync(file).subarray(0, 5).toString() !== '%PDF-') throw new Error(`Cabeçalho PDF inválido: ${path}`);
  }
  const allowed = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg', '.ico', '.woff', '.woff2', '.css', '.js', '.txt']);
  function walk(path: string) {
    if (!existsSync(path)) return;
    for (const name of readdirSync(path)) {
      const file = resolve(path, name); const stat = lstatSync(file);
      const rel = '/' + relative(root, file).replaceAll('\\', '/');
      if (stat.isSymbolicLink()) throw new Error(`Link simbólico não permitido em public: ${rel}`);
      if (stat.isDirectory()) { walk(file); continue; }
      const ext = extname(name).toLowerCase();
      if (ext === '.pdf') { if (!approved.has(rel)) throw new Error(`PDF não aprovado em public: ${rel}`); }
      else if (!allowed.has(ext)) throw new Error(`Arquivo não permitido em public: ${rel}`);
    }
  }
  walk(root);
}
