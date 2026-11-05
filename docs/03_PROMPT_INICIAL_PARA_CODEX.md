# Prompt para o Codex — novo Instituto Fluir (Astro + Markdown + GitHub + cPanel)

> Mantenha `AGENTS.md` na raiz e a documentação deste kit em `docs/`. Os caminhos citados são relativos à raiz do projeto. Leia `AGENTS.md` e os documentos numerados antes de implementar. **A especificação 3.0, com inventário das capturas, substitui inteiramente a proposta antiga de Laravel/Filament**.

---

Atue como engenheiro sênior de frontend/SSG, especialista em Astro, acessibilidade, arquitetura de informação, migração de WordPress e transparência pública de OSCs.

Estamos reconstruindo **https://institutofluir.org.br/**. **O site atual é WordPress hospedado em cPanel.** O novo será **100% estático**, com conteúdo editorial versionado em **Markdown (.md)**, build no **GitHub Actions** e deploy de `dist/` no **mesmo cPanel**, sem WordPress/PHP/banco/Node em produção.

Leia integralmente:

- `docs/01_INVENTARIO_E_DIAGNOSTICO.md` — inventário externo e complemento sobre capturas WordPress;
- `docs/02_ESPECIFICACAO_SITE_MROSC.md` — requisitos e padrões de conteúdo;
- `docs/04_MIGRACAO_WORDPRESS_CPANEL.md` — estratégia de extração e migração;
- `docs/05_CI_CD_CPANEL.md` — integração contínua e limites de segurança;
- `docs/06_MODELOS_MARKDOWN.md` — exemplos editoriais;
- `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md` — **testes e regras obrigatórios**, não opcionais;
- `docs/08_CATALOGO_DOCUMENTOS_README.md` — cinco links para documentos originais identificados mas não baixados;
- `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md` — análise página a página de **9 páginas distintas** capturadas em 10 PDFs;
- `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` — **72 URLs/hrefs distintos** recuperados de hyperlinks;
- `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv` — **29 mapeamentos propostos**;
- `docs/12_NOTICIAS_IDENTIFICADAS.csv` — **10 notícias** vistas na página 1 (há página 2);
- `docs/13_DIRETRIZES_VISUAIS_E_UX.md` — linguagem visual e critérios de aceite;
- `docs/14_CONTATO_UNICO.md` — **contato oficial confirmado** e implementação a partir de fonte única;
- `sementes_conteudo/` — transcrições parciais **sempre como rascunhos**;
- `AGENTS.md` — convenções para desenvolvimento contínuo.

## Entregas da primeira implementação

1. **Auditoria do repositório**: identifique o que já existe; preserve código útil e arquivos do usuário. Documente descobertas em `docs/STATUS_IMPLEMENTACAO.md`.
2. **Fundação do Astro**: se o repositório estiver vazio, inicialize Astro (versão estável e dependências compatíveis), `output: 'static'`, TypeScript, Tailwind CSS, npm e `package-lock.json`; não adicionar adapter SSR.
3. **Conteúdo**: criar Content Collections com `glob()` e schemas Zod para `paginas`, `projetos`, `parcerias`, `noticias` e `documentos`. Todos os textos públicos, títulos, dados e relacionamentos devem vir de arquivos `.md`; `.astro` serve somente para layout/componentização.
4. **Visual institucional premium e MOBILE-FIRST obrigatório**: estruturar design system, cabeçalho, navegação mobile, rodapé, botões, tipografia, padrões de cards, hero editorial e estados vazios. Reflow real em 320/375/768/1024/1440 px, sem overflow horizontal global. Basear-se em referências sem copiar layout ou marca.
5. **Rotas públicas reais**: `/, /institucional/, /institucional/historia/, /institucional/cultura/, /institucional/equipe/, /institucional/governanca/, /faq/, /atuacao/, /projetos/, /projetos/[slug]/, /noticias/, /noticias/[slug]/, /transparencia/, /transparencia/parcerias/, /transparencia/parcerias/[slug]/, /contato/, /politica-de-privacidade/, /acessibilidade/` e página 404.
6. **Projetos prioritários**: lista com filtros simples e detalhe com apresentação, atividades, galeria, indicadores/fonte, notícias relacionadas e links para as parcerias públicas pertinentes. Use dados confirmados; não transforme metas em resultados. Se sem informação aprovada, deixe `draft: true` ou uma página com conteúdo editorial neutro e factual.
7. **Transparência/MROSC prioritária**: página geral, lista de parcerias e detalhe com campos aplicáveis do art. 11, parágrafo único, I–VI da Lei nº 13.019/2014. Separe valor global de valores liberados, data prevista de prestação de contas de data de apresentação, documentos publicados de documentos internos. `draft: false` deve exigir validações legais mínimas e existência de relações/arquivos públicos; falhas precisam interromper o build.
8. **Relações**: projetos ↔ parcerias por slugs, conferidos no build. Um projeto pode ter N parcerias e vice-versa. Notícias e documentos devem poder relacionar-se com projetos/parcerias sem duplicar dados.
9. **Busca obrigatória NO MENU (desktop e mobile)**: botão de lupa `Pesquisar no site` no cabeçalho, acionando modal acessível **Pagefind Component UI** após `astro build`. Suportar toque, teclado, Escape, restauração do foco, buscas em páginas/projetos/notícias/parcerias/**fichas HTML de PDFs**; não indexar rascunhos nem documentos privados. Busca de texto dentro de PDFs não é automática.
10. **Acessibilidade WCAG 2.2 AA e qualidade**: implementar link pular para conteúdo, HTML semântico/landmarks, `lang=pt-BR`, headings, contraste, `alt`, foco visível, menu e modal com teclado, `prefers-reduced-motion`, acessibilidade de formulários/PDFs, mídia, SEO (canonical/OpenGraph/sitemap/robots) e imagens responsivas. Criar testes automatizados e **plano de testes manuais com leitor de tela e zoom 200/400%**; não declarar conformidade sem testes.
11. **GitHub Actions**: incorporar/ajustar `.github/workflows/site.yml`, rodando CI em PR e em `main`; publicar automaticamente **apenas staging** em `main` e produção **apenas manualmente**, após validação/aprovação. Configuração por GitHub Environments; não colocar credenciais em código.
12. **Deploy seguro**: incluir `scripts/deploy-rsync.sh` com chave SSH e host key verificados, checagem do diretório remoto, sentinela `.fluir-static-deploy` e proteção explícita contra apagar o WordPress. **Sem `--delete` no MVP**, especialmente na pasta do WordPress. Caso `rsync/SSH` não estejam disponíveis, mantenha CI funcional e documente opção SFTP/FTPS, sem fingir implantação.
13. **Migração assistida**: criar ferramentas/scripts **offline** para converter export WordPress WXR, extrair URLs/slugs, detectar shortcodes, exportar imagem/referências e gerar relatórios de revisão. **Não executar a migração nem mexer na produção sem backup/export real.**
14. **Testes**: verificar build, ausência de `draft: true` nas rotas públicas, links/coleções, projeto-parceria, rota de detalhes, SEO básico e validação de campos MROSC. Acrescentar testes de lupa desktop/mobile, busca em projetos/MROSC/documentos, teclado (Tab/Esc/foco), contraste/reflow e checklist manual WCAG 2.2 AA. Documentar testes executados, não presumidos. Registre os testes efetivamente executados; não alegue sucesso se não rodaram.
15. **Documentos PDF**: criar fichas HTML indexáveis com metadados `.md`, associar a projetos/parcerias e validar permissões de publicação e acessibilidade de cada PDF. `docs/08_CATALOGO_DOCUMENTOS.csv` lista **cinco links de download identificados em capturas**; os **arquivos PDF originais não foram recebidos**.
16. **Documentação**: README com `npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run check` (quando configurado), como criar projeto/artefato MROSC `.md`, configuração GitHub e checklist de publicação.

## Não negociáveis

- **NUNCA** configurar `rsync --delete` ou FTPS mirror contra `public_html` que ainda contenha o WordPress atual.
- **NUNCA** copiar backup MySQL, `wp-config.php`, credenciais, fotos não autorizadas ou documentos pessoais de beneficiários para repositório/publicação.
- **NUNCA** apresentar informação presumida como oficial, inclusive valores liberados, conclusões de prestação de contas ou resultados de projeto.
- Não transformar o novo site em WordPress headless nem criar backend próprio.
- Não recriar a experiência de administração do WordPress: a fonte editorial é Git + `.md` e revisão por PR.
- Não considerar PDF linkado automaticamente acessível ou pesquisável em texto completo; fornecer ficha HTML e alternativa quando necessária.
- Não permitir que a busca dependa de recurso pago ou de banco no servidor.
- Não inserir formulários locais falsamente funcionais; qualquer inscrição exige serviço realmente apto a receber e proteger dados.
- Não inventar logo, paleta oficial, nomes, currículos, endereço ou mandato da diretoria. Para informações não confirmadas, usar conteúdo neutro ou rascunho, explicitando as pendências.
- Não liberar publicação do site em produção por padrão; primeiro homologação isolada.
- Preservar, ou redirecionar após aprovação, URLs antigas identificadas: `/projeto-raias-do-amanha/` e `/festival-das-minas-2026`.
- Todo conteúdo público e mensagens de interface em pt-BR; código e nomes de componentes podem ser em inglês.

## Execução

Implemente incrementalmente, sem depender de respostas adicionais para decisões técnicas comuns. **Comece agora pela fundação Astro, coleções e schemas, visual institucional e páginas reais de projetos/transparência**, além de CI configurado para build mesmo sem secrets de deploy. Use as páginas, URLs e textos rascunho das capturas para configurar rotas reais e preparar a migração, **sem inventar o que está oculto**. Se a migração integral do WordPress depender de exportação futura, produza ferramentas e tabela de pendências, mas não bloqueie a arquitetura.

Ao final, informe: estrutura criada, arquivos alterados, comandos executados, testes que passaram/falharam, páginas disponíveis, campos das coleções, pendências de conteúdo, secrets/variáveis que preciso cadastrar, e próximo ciclo de implementação. Não afirme que houve deploy em cPanel caso não tenha ocorrido.


## Nova evidência de origem — regras adicionais (05/11/2026)

- As **dez capturas FireShot são imagens de páginas do site**, **não são documentos de estatuto, atas ou demonstrativos**. O Codex **não deve** anunciar 'PDFs de prestação de contas importados' com base apenas nas capturas.
- A evidência mostra **dois projetos antigos**: `/projetos/raias-do-amanha/` e `/projetos/festival-das-minas/`. Mantê-los no novo `/projetos/` e adicionar item Projetos no menu primário.
- Criar páginas de História, Cultura, Equipe e Governança utilizando dados de `sementes_conteudo` **somente em modo rascunho** até validação. A captura FAQ mostra perguntas sem respostas; jamais inventá-las.
- **10 notícias** da primeira página estão listadas em `docs/12_NOTICIAS_IDENTIFICADAS.csv`; há um link de paginação para `/noticias/page/2/` ainda não examinado. Não declarar migração integral sem export WXR.
- `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` contém URLs **decodificadas** das anotações PDF: não usar URLs `getfireshot.com/pdf_` em botões nem nos redirects. `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv` é matriz de **propostas**, não redirects prontos para produção.
- **Contato oficial confirmado pelo responsável em 05/11/2026:** exibir somente **(62) 99644-0254** e usar `tel:+5562996440254` e `https://wa.me/5562996440254` em todo o site. Usar fonte única Markdown, sem valores divergentes hardcoded. Rejeitar links herdados do WordPress com outro número; seguir `docs/14_CONTATO_UNICO.md`.
- **Transparência:** não inventar o conteúdo dos acordeões 2022–2025 nem o valor liberado das parcerias. Conferir declaração sobre 2025 com departamento financeiro; a nota `Portaria 115` do organograma deve ser datada e revisada.
- **Formulário de contato:** não simular envio. Entregar a página com canais corretos após validação e documentar integração externa segura como pendência se não configurada.
