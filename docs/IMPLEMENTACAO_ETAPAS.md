# Registro das etapas locais

## Etapa 1 — fundação

Astro 7.4.6, Tailwind 4.3.4, Zod 4 e TypeScript configurados para saída estática.
Coleções tipadas para configuração, páginas, notícias, FAQ, projetos, documentos
 e parcerias. Contato oficial validado em uma única configuração Markdown.

Verificação: cinco testes de publicação/relações passaram; npm run check
terminou com zero erros, avisos ou sugestões de diagnóstico; npm run build gerou
uma página estática. Coleções ainda vazias produzem avisos informativos do loader.
A primeira tentativa identificou bloqueio de telemetria fora do workspace;
ASTRO_TELEMETRY_DISABLED foi definido nos scripts. Tipos Node foram adicionados
após diagnóstico TypeScript. As verificações foram repetidas com sucesso.

O runtime Node 22.23.4 é local ao projeto. Nada foi alterado no Node global,
no WordPress, no remoto ou no cPanel.
