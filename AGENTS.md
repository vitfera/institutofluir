# AGENTS.md — Instituto Fluir

## Missão

Reconstruir `institutofluir.org.br` em **Astro estático** com conteúdo institucional, projetos e transparência MROSC em **Markdown**, versionados no GitHub e publicados no cPanel por CI/CD.

## Arquitetura aprovada

- Conteúdo: `src/content/**/*.md` com frontmatter tipado por Astro Content Collections + Zod.
- Layout: Astro, Tailwind e TypeScript apenas onde necessário.
- Build: npm/lockfile, `astro build` e Pagefind após build; artefato `dist/`.
- Deploy: GitHub Actions → staging cPanel automaticamente, produção somente com acionamento e aprovação explícitos até a migração.
- Não introduzir WordPress headless, Laravel, CMS tradicional, banco de dados, backend de produção, Node server, nem microsserviços.

## Regras importantes

1. `projetos` e `parcerias` são entidades diferentes; relacionamento múltiplo entre elas por slug validado.
2. Toda parceria pública publicada tem dados exigíveis pelo art. 11, I–VI, Lei nº 13.019/2014, com revisão de documentação e campo de aplicabilidade.
3. `draft: true`: não criar página pública nem indexar. Não incluir em `dist/` documentos privados.
4. Não inventar números, repasses, resultados, certidões, pessoas ou datas. Evitar dados pessoais de participantes.
5. Usar imagens aprovadas, otimização e `alt`; objetivo WCAG 2.2 AA.
6. **Mobile-first, busca na lupa do menu em desktop/mobile e WCAG 2.2 AA são critérios obrigatórios.** Ver `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md`; fazer QA manual/automatizado, sem promessa de conformidade sem evidência.
7. PDFs são catalogados e ligados a projetos/parcerias por fichas HTML acessíveis; não pressupor que Pagefind indexe o texto integral do PDF.
8. Não fazer deploy destrutivo; repositório e cPanel atual não são a mesma pasta. WordPress deve permanecer íntegro até a migração assinada.
9. Proteger credenciais exclusivamente em GitHub Secrets/Environments e evitar logs sensíveis.
10. Priorizar conteúdo legível, SEO, mobile, velocidade e facilidade de manutenção.
11. As 10 capturas FireShot são **evidência visual**, não arquivos originais de documentos. FAQ/respostas e demonstrativos fechados **não foram extraídos das capturas**. Para as novas evidências do XML e do backup local, consultar `docs/STATUS_IMPLEMENTACAO.md` e `docs/migracao/ARQUIVOS_WORDPRESS.md`; presença de arquivo não equivale a aprovação para publicação.
12. No novo menu incluir **Projetos** no primeiro nível e preservar as URLs WordPress documentadas, com redirect só depois da validação.
13. **Contato oficial já confirmado pelo responsável:** usar exclusivamente **(62) 99644-0254** em todo o site, inclusive cabeçalho, rodapé, página de contato, WhatsApp, `tel:`, SEO e dados estruturados. Os `href` corretos são `tel:+5562996440254` e `https://wa.me/5562996440254`. Fonte única do número em Markdown; nunca reaproveitar links de telefone históricos das capturas. Ver `docs/14_CONTATO_UNICO.md`.
14. Revisar termos de transparência de 2025, afirmações sobre recursos públicos e declaração `Portaria 115` antes de publicá-los como fatos atuais.
15. Os originais de PDFs identificados na auditoria possuem dados pessoais. Usar as cópias de consulta saneadas e seus hashes; nunca reintroduzir os originais em Git ou `dist/`. Antes de qualquer push executar `npm run check:git-privacy` e respeitar o hook de proteção. O saneamento não constitui aprovação de privacidade, assinatura ou acessibilidade. Ver `docs/VALIDACAO_LOCAL_FINAL.md` e `docs/migracao/AUDITORIA_DOCUMENTOS.md`.
16. `Projetos Instituto Fluir.pdf` é uma referência local fornecida em 11/11/2026 e não deve ser comitado, copiado para assets/public ou incluído em Docker/`dist/`. As informações editoriais aproveitadas ficam em Markdown para revisão; previsões e metas de 2027 não são resultados realizados. Manter o contato oficial da configuração, descartando o telefone histórico do PDF. Ver `docs/migracao/PROJETOS_PDF_LOCAL.md`.

## Leitura obrigatória

A documentação de referência, os planos, os diagnósticos e os catálogos ficam em
`docs/`. Manter este `AGENTS.md` na raiz para orientar o repositório. O Markdown
editorial do site seguirá a arquitetura aprovada em `src/content/`.

Para conferir a execução local, começar por `docs/PLANO_IMPLEMENTACAO_LOCAL.md`:
é a referência das cinco etapas aprovadas. Relatórios e checklists complementares
não o substituem; conferir cada requisito contra arquivos e evidências reais.

`docs/01_INVENTARIO_E_DIAGNOSTICO.md`, `docs/02_ESPECIFICACAO_SITE_MROSC.md`, `docs/03_PROMPT_INICIAL_PARA_CODEX.md`, `docs/04_MIGRACAO_WORDPRESS_CPANEL.md`, `docs/05_CI_CD_CPANEL.md`, `docs/06_MODELOS_MARKDOWN.md`, `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md`, `docs/08_CATALOGO_DOCUMENTOS_README.md`, `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md`, `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`, `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`, `docs/12_NOTICIAS_IDENTIFICADAS.csv`, `docs/13_DIRETRIZES_VISUAIS_E_UX.md`, `docs/14_CONTATO_UNICO.md`, `sementes_conteudo/`.

## Comandos esperados

- `npm ci` para instalações reprodutíveis após lockfile existir;
- `npm run dev` para desenvolvimento;
- `npm run build` para renderização estática e indexação da busca;
- `npm run check` para verificações configuradas;
- `npm run preview` para conferir `dist/`.

Documentar scripts adicionados e resultados efetivos. Não publicar staging/produção se faltarem secrets ou autorização.
