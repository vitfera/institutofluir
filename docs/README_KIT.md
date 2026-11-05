# Kit de migração e implementação do novo Instituto Fluir

**Versão 3.1 — 05/11/2026 — com auditoria de capturas WordPress e contato oficial confirmado**

## Objetivo

Reconstruir `institutofluir.org.br`, atualmente WordPress em cPanel, como **site Astro gerado estaticamente**, com conteúdo institucional em **Markdown**, **GitHub Actions** e publicação segura em **cPanel**. Priorizar **Projetos** e **Transparência/MROSC**.

**Requisitos obrigatórios incorporados nesta versão:** responsividade mobile-first, acessibilidade WCAG 2.2 AA (com validação manual) e **busca Pagefind integrada ao cabeçalho desktop/mobile**. PDFs serão catalogados, ligados a projetos/parcerias e incluídos na busca por fichas HTML públicas.

## Documentos

Documentação e catálogos deste kit ficam em `docs/`; `AGENTS.md` permanece na
raiz. Os caminhos citados neste kit são relativos à raiz do projeto.

- `docs/01_INVENTARIO_E_DIAGNOSTICO.md` — levantamento com evidências externas + capturas WordPress; ainda incompleto até export WXR.
- `docs/02_ESPECIFICACAO_SITE_MROSC.md` — produto, conteúdo, arquitetura e transparência.
- `docs/03_PROMPT_INICIAL_PARA_CODEX.md` — prompt principal para iniciar no Codex.
- `docs/04_MIGRACAO_WORDPRESS_CPANEL.md` — como exportar WordPress e tratar PDFs/URLs.
- `docs/05_CI_CD_CPANEL.md` — fluxo de build e deploy seguro, com variáveis necessárias.
- `docs/06_MODELOS_MARKDOWN.md` — padrões para projetos, parcerias, notícias e documentos.
- `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md` — **critérios obrigatórios e testes de aceite**.
- `docs/08_CATALOGO_DOCUMENTOS.csv` — cinco links de documentos originais identificados nas capturas, todos pendentes de download/análise.
- `docs/08_CATALOGO_DOCUMENTOS_README.md` — instruções para o catálogo.
- `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md` — diagnóstico **página a página** (9 páginas distintas; 10 capturas).
- `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` — **72 links distintos** recuperados dos PDFs FireShot (inclui categorias/âncoras; não 72 páginas).
- `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv` — **29 mapeamentos** de URLs a preservar/redirecionar sob revisão.
- `docs/12_NOTICIAS_IDENTIFICADAS.csv` — **10 notícias** identificadas na primeira página.
- `docs/13_DIRETRIZES_VISUAIS_E_UX.md` — orientações de design, acessibilidade e busca.
- `docs/14_CONTATO_UNICO.md` — **número oficial validado** e regras de implementação de telefone/WhatsApp em todo o site.
- `sementes_conteudo/` — transcrições de História, Cultura e rascunhos de outras seções **não aprovados**.
- `AGENTS.md` — regras persistentes para o Codex.
- `.github/workflows/site.yml` e `scripts/deploy-rsync.sh` — **modelos seguros** de CI e deploy para o Codex adaptar à implementação real.

**Contato oficial confirmado:** **(62) 99644-0254**, único telefone e WhatsApp, inclusive no cabeçalho, rodapé, contato e SEO. Fonte única em Markdown e geração programática dos links `tel:+5562996440254` e `https://wa.me/5562996440254`.

## Como utilizar

1. Durante o desenvolvimento local, mantenha a documentação e os catálogos deste kit em `docs/`, com `AGENTS.md` na raiz. O repositório GitHub já foi indicado pelo responsável; o primeiro envio ocorrerá após a validação local, sem dados privados.
2. Abra o repositório no Codex e forneça o conteúdo de `docs/03_PROMPT_INICIAL_PARA_CODEX.md` como instrução inicial. O Codex deve respeitar `AGENTS.md`.
3. Codex implementa Astro, coleções, layout, projetos, transparência, busca e testes. Antes de publicar, revisar conteúdo e conformidade.
4. As **capturas de tela em PDF já foram analisadas**. Para completar a migração, exportar WXR/`wp-content/uploads/`, recuperar arquivos originais de `/download/` e respostas fechadas do FAQ/demonstrativos. Não colocar backup integral WordPress em repositório.
5. Configurar ambiente staging no cPanel, credenciais e GitHub Environments. **Não substituir WordPress em produção até homologação.**

## Limitações atuais

O inventário foi atualizado com **10 capturas FireShot**, mas **não é** uma exportação integral do WordPress. Os PDFs de documentos institucionais e contábeis **não estão anexados**: só temos as capturas das páginas e links desses arquivos. A existência dos modelos de workflow e shell script **não significa** que tenham sido testados na hospedagem do usuário ou publicados no domínio.
