# Instituto Fluir — Especificação funcional e técnica para site estático

**Versão 3.0 — 05/11/2026 — revisada com capturas do WordPress**  
**Domínio final:** https://institutofluir.org.br/  
**Ambiente atual:** WordPress em cPanel  
**Novo ambiente:** Astro estático, conteúdo em Markdown, GitHub Actions, publicação no mesmo cPanel  
**Prioridades:** apresentação institucional, **Projetos** e **Transparência/MROSC**.

**Base documental adicional:** 10 capturas FireShot de 9 páginas distintas; ver `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md` e `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`.

**Critérios obrigatórios:** layout mobile-first, acessibilidade WCAG 2.2 AA e busca integrada ao menu em desktop/mobile, incluindo fichas públicas de PDFs. Ver `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md`.

> **Decisão de arquitetura:** substituir integralmente o planejamento antigo com Laravel, Filament e banco de dados. A hospedagem recebe apenas HTML/CSS/JS/imagens/PDFs do build. Não executar Node.js, PHP nem CMS no servidor para servir o novo site.

## 1. Objetivos do produto

1. Apresentar o Instituto, sua atuação e seus projetos com visual contemporâneo e identidade própria.
2. Criar acervo de projetos com páginas individuais, conteúdo editorial, fotos, datas, localidades, indicadores e documentação relacionada.
3. Divulgar parcerias celebradas com o poder público e informações de transparência MROSC, com organização clara e verificável.
4. Publicar notícias, oportunidades e materiais institucionais sem precisar de um CMS tradicional.
5. Transformar cada edição de `.md` no GitHub em build, validação e, depois da homologação, deploy no cPanel.
6. Preservar SEO, URLs legadas e documentos relevantes do WordPress.

## 2. Referências de arquitetura, conteúdo e design

- https://metaeverso.org.br/ — composição institucional e apresentação de projetos e programas.
- https://institutoreacao.org.br/ — narrativa de impacto e participação social.
- https://institutosabin.org.br/transparencia/ — organização de governança e documentos.

Tom visual desejado: contemporâneo, acolhedor sem infantilização, fotografias autênticas dos projetos, hierarquia tipográfica forte, blocos editoriais espaçosos, animações sutis, confiança institucional. Não copiar marca, fotografias nem textos das referências. Respeitar a identidade do Fluir após extração da logomarca, cores e fontes originais.

## 3. Stack técnica

| Elemento | Tecnologia | Motivo |
| --- | --- | --- |
| SSG/frontend | **Astro** (saída `static`) | Páginas rápidas, excelentes para conteúdo e SEO |
| Estilos | **Tailwind CSS** | Componentes consistentes e responsivos |
| Conteúdo | **Markdown `.md` com YAML frontmatter** | Versionável, simples de editar e revisar |
| Conteúdo avançado | MDX `.mdx` apenas quando indispensável | Possibilita componentes sem converter tudo em código |
| Coleções | Astro Content Collections com `glob()` e **Zod** | Tipagem, esquema e validação no build |
| Busca | **Pagefind** + Component UI modal no menu | Busca de páginas estáticas sem API, acessível em desktop/mobile |
| SEO | Sitemap, canonical, Open Graph, JSON-LD e RSS para notícias | Descoberta e compartilhamento |
| CI/CD | GitHub Actions, npm ci e artefato `dist/` | Build reprodutível |
| Hospedagem | cPanel atual | Sem banco/Node no servidor |
| Deploy preferido | SSH+rsync; alternativa SFTP/FTPS após diagnóstico | Automatização de publicação |
| Edição | GitHub web, pull requests e Codex | Não requer painel administrativo |

**Não criar**: Laravel, Filament, painel de login, banco, API própria, Docker de produção, CMS headless ou microsserviços. Docker local é opcional, não obrigatório. Cuidar para que CSS, scripts e links funcionem no domínio raiz.

## 4. Páginas e rotas

```text
/
/institucional/
/institucional/historia/
/institucional/cultura/
/institucional/equipe/
/institucional/governanca/
/atuacao/
/faq/
/projetos/
/projetos/[slug]/
/noticias/
/noticias/[slug]/
/transparencia/
/transparencia/institucional/
/transparencia/parcerias/
/transparencia/parcerias/[slug]/
/transparencia/relatorios/
/parceiros/
/contato/
/busca/                         # opcional: página complementar
/documentos/[slug]/            # fichas HTML de PDFs públicos
/politica-de-privacidade/
/acessibilidade/
```

Menu principal: **Início · O Instituto (História, Cultura, Equipe, Governança) · Projetos · Notícias · Transparência · Contato + botão de busca (lupa)**. A página **FAQ** continua acessível em `/faq/`, no rodapé e por links de apoio; os eixos de atuação podem integrar uma página própria e o submenu institucional. O botão de busca deve existir no **cabeçalho desktop e mobile**, com nome acessível `Pesquisar no site`, modal navegável por teclado e suporte a `Escape`. No mobile, priorizar menu acessível e links claros para Projetos e Transparência. Rodapé: CNPJ, meios de contato e endereço **verificados**, documento institucional, privacidade e canais de informação.

### Página inicial

- Hero com título institucional, fotografia real autorizada, CTA **Conheça nossos projetos** e CTA **Transparência**.
- Texto de propósito, missão e eixos de atuação (extraídos do material institucional aprovado).
- Projetos em destaque por frontmatter `featured: true`.
- Indicadores auditáveis de impacto (valor, unidade, período, fonte; nunca números genéricos).
- Notícias recentes, parceiros/apoios categorizados, atalho para documentos.
- Responsividade e acessibilidade WCAG 2.2 AA como meta.

## 5. Modelo editorial: conteúdo totalmente em Markdown

```text
src/
  content.config.ts
  content/
    paginas/
      inicio.md
      institucional.md
      contato.md
    projetos/
      raias-do-amanha.md
      festival-das-minas-2026.md
    parcerias/
      termo-exemplo.md
    noticias/
      noticia-exemplo.md
    documentos/
      estatuto.md
    indicadores/
      indicador-exemplo.md
  components/
  layouts/
  pages/
  styles/
public/
  imagens/
  documentos-publicos/
  .htaccess       # somente após revisar regras reais de redirecionamento
.github/workflows/site.yml
scripts/deploy-rsync.sh
AGENTS.md
```

- `*.md` guardam textos e dados editoriais. O frontmatter descreve capa, datas, etiquetas, relacionamentos e demais propriedades estruturadas.
- Arquivos de componentes `.astro` são **templates de apresentação**, não conteúdo editorial; não interpretar "tudo em Markdown" como proibição de HTML/CSS/TypeScript de build.
- `draft: true` significa **não renderizar em produção**, nem adicionar ao sitemap ou à busca.
- Todas as coleções recebem esquema de validação Zod. Campos faltantes de registros MROSC publicados causam erro explícito no build.
- O conteúdo é fonte única: referências entre objetos usam `slug`/ID, não cópia de dados. Documento público não deve aparecer automaticamente apenas porque foi importado.
- `src/content` nunca deve conter informações sigilosas: repositório privado também pode vazar; dados privados ficam fora do código e de `public`.
- Alterações relevantes em documentos e dados devem passar por revisão via pull request e ter trilha de commits; o Git é um controle de versões, mas não substitui o processo institucional de guarda e aprovação documental.

## 6. Área PRIORITÁRIA: Projetos

### Lista `/projetos/`

- Cards com foto, nome, resumo, área, local e status.
- Busca Pagefind e filtros client-side por área, ano, local e situação, quando volume justificar.
- Destaques, ordenação por data e paginação simples.
- Projetos sem capa usam visual institucional neutro, sem inventar fotografias.

### Detalhe `/projetos/[slug]/`

- Capa e identidade do projeto; resumo; objetivos; histórico; período; municípios; público atendido descrito de modo agregado.
- Blocos de atividades, atualizações, galeria, indicadores e resultados (metas separadas do realizado).
- Parceiros classificados como concedente, realizador, patrocinador ou apoiador, conforme documentação.
- Se existir parceria pública relacionada: links destacados para a página da **Transparência** correspondente.
- Conteúdos **com páginas de projeto confirmadas na captura do WordPress**: **Raias do Amanhã** (`/projetos/raias-do-amanha/`) e **Festival das Minas** (`/projetos/festival-das-minas/`). Outros projetos mencionados em pesquisa externa (cooperação Rede Mapas e Laço Azul) só devem ser incluídos após comprovação institucional. **Validar nomenclaturas, status, autoria, fontes e documentos antes de publicar.**
- Projeto pode estar associado a **zero, uma ou várias** parcerias, e uma parceria pode vincular **vários projetos**.
- Landing pages antigas (ex.: inscrições) exigem tratamento próprio. Não substituir automaticamente formulário ativo por página meramente informativa.

### Dados-chave do projeto

`title`, `slug` (derivado do nome de arquivo quando possível), `description`, `area`, `status`, `cover`, `dateStart`, `dateEnd?`, `city`, `featured`, `draft`, `partnerships: [slugs]`, `indicators: [slugs]`, `gallery`, `seo`.

Datas e valores exibidos devem carregar fonte e data de referência quando usados como resultados e impacto.

## 7. Área PRIORITÁRIA: Transparência e MROSC

### Fundamento

**Lei Federal nº 13.019/2014, texto atualizado, art. 11, parágrafo único, incisos I a VI**. A OSC deve divulgar na internet e em locais visíveis as parcerias **celebradas** com a administração pública. O site cobre a internet; a obrigação de divulgação física continua existindo.

Referência oficial: https://www2.camara.leg.br/legin/fed/lei/2014/lei-13019-31-julho-2014-779123-normaatualizada-pl.html

### Modelo de transparência por parceria celebrada

| Base | Campos obrigatórios, segundo aplicabilidade | Como representar |
| --- | --- | --- |
| Art. 11, I | Data de assinatura; identificação do instrumento; órgão público | `signedAt`, `instrumentType`, `instrumentNumber`, `governmentBody` |
| Art. 11, II | Nome/CNPJ da OSC | Dados institucionais validados, de fonte única |
| Art. 11, III | Objeto oficial | `officialObject`, sem substituir por resumo de marketing |
| Art. 11, IV | Valor total e valores **efetivamente liberados** (quando cabível) | `totalAmount` + entradas `releases[]` com data/valor/fonte |
| Art. 11, V | Situação da prestação de contas; data prevista e efetiva de apresentação; prazo de análise; resultado conclusivo | `accountability` com datas/status e valores aplicáveis |
| Art. 11, VI | Quando equipe remunerada com recursos da parceria: total, funções e remuneração prevista para o exercício | `teamCompensation` com aplicabilidade, exercício, funções e totais |

### Página de transparência `/transparencia/parcerias/[slug]/`

- Instrumento e entidade pública; identificação OSC/CNPJ; assinatura, período e objeto.
- Financeiro: valor global, aditivos, pagamentos/valores liberados **separados** do valor pactuado.
- Prestação de contas: datas, prazo, situação, conclusão e links para documentos públicos.
- Equipe remunerada com recursos da parceria: dados exigidos pelo art. 11 VI, quando aplicável, evitando exposição de dados pessoais desnecessários.
- Documentos oficiais autorizados: termos, aditivos, plano de trabalho, relatórios, documentos de prestação de contas e referências a processos públicos, quando aplicável.
- Fontes oficiais, data da última conferência, link para projeto(s), anotação de quais dados ainda estão em validação.

**Distinções inegociáveis:** aprovado para captação ≠ recursos captados; valor total do instrumento ≠ valor liberado; proposta submetida ≠ parceria celebrada; projeto social ≠ instrumento jurídico.

Regras editoriais:

1. Publicação só após validação documental e preenchimento dos campos legalmente exigíveis.
2. Dado não apurado é `null`/pendente, nunca zero, valor em branco ou dado fabricado.
3. Uma lista vazia de liberações não prova ausência de repasses; registrar expressamente a situação financeira verificada.
4. Manter `draft: true` para registros não prontos. Ao liberar `draft: false`, o build valida completude e relacionamentos.
5. A atualização de dados é obrigação operacional do Instituto; o site estático apenas publica a última versão aprovada.
6. Normas estaduais/municipais, instrumentos e exigências do órgão concedente podem ampliar o conjunto de documentos e divulgações. Revisão jurídica/contábil necessária.

### Transparência institucional (boa prática, não confundir com o mínimo do art. 11)

Estatuto, dados de diretoria/conselho e mandato vigente, documentos de utilidade pública, relatórios de atividades, documentos financeiros e políticas formalmente aprovadas, por exercício. A existência de uma seção não autoriza publicar documentos pessoais ou versões não aprovadas.

## 8. Notícias, documentos e entidades relacionadas

- Notícias são arquivos Markdown com `date`, `title`, `summary`, `cover`, `tags`, `relatedProjects` e `draft`.
- Documentos públicos podem ter metadados em `.md` e arquivo real em `public/documentos-publicos/`; impedir indexação de arquivo privado apenas por não exibir link **não** é suficiente.
- Manter relatórios por exercício/tema, com linguagem clara e nomes que facilitem auditoria.
- Documentos oficiais devem ser imutáveis no histórico quando possível: nova versão e justificativa, não sobrescrever silenciosamente documento já publicado.

## 9. Responsividade, acessibilidade, busca, privacidade e formulários

**Especificação de aceite completa em `docs/07_RESPONSIVO_ACESSIBILIDADE_BUSCA.md`.**

- **Mobile-first obrigatório**: testar 320, 375, 768, 1024 e 1440 CSS px; zoom 200/400%; evitar overflow horizontal global; tratar tabelas MROSC em telas pequenas.
- **WCAG 2.2 AA como meta verificável**: HTML semântico, link pular para conteúdo, navegação por teclado/leitores de tela, contraste, foco visível e não oculto, `alt`, legendas, textos acessíveis e redução de movimento. Testes automáticos e manuais.
- **Busca global no menu** via Pagefind Component UI, modal com teclado e `Escape`, indexando projetos, notícias, páginas, parcerias e **fichas HTML de PDFs**. Não presumir indexação do texto bruto dos PDFs.
- Documentos PDF precisam ser **inspecionados quanto à acessibilidade** e, quando necessário, ter alternativa HTML equivalente, especialmente em conteúdo essencial.
- LGPD: política aderente aos tratamentos reais, dados mínimos e cuidado especial com imagem/dados de crianças e adolescentes.
- Não publicar CPF, endereço residencial ou documentação individual de beneficiários; verificar autorizações de imagens antes de migrá-las.
- Site estático **não processa formulário no servidor**. Para contato, usar e-mail institucional ou solução externa com finalidade, política de privacidade, antispam e proteção de dados; para inscrições em projetos, preservar fluxo/sistema competente validado.
- Não adicionar analytics/marketing com cookies não essenciais sem revisar informação e gestão de consentimento quando aplicável.

## 10. SEO, performance e migração

- Idioma `pt-BR`, títulos e metadescrições únicos, canonical `https://institutofluir.org.br`, Open Graph, Twitter cards, JSON-LD adequado e sitemap sem rascunhos.
- Assets locais otimizados (WebP/AVIF), imagens responsivas e lazy loading, fontes com carregamento planejado.
- URLs amigáveis com barra final consistente e mapeamento 301 do WordPress.
- Páginas 404 com orientação e busca.
- Não alterar domínio, e-mail ou configurações DNS durante a fase de homologação.
- Incluir `robots.txt` de produção e bloquear a indexação de staging por autenticação (recomendado), e `noindex` adicional. `robots.txt` sozinho não é proteção.

## 11. GitHub Actions e cPanel

**Fluxo:** `git push` → `npm ci` → validação Zod → `astro build` → `pagefind --site dist` → testes → artefato `dist/` → deploy seguro.

- `pull_request`: roda build e testes, **não publica**.
- `push` em `main`: envia automaticamente para homologação `staging`, em pasta/subdomínio separado do WordPress.
- Publicação em produção: execução manual `workflow_dispatch` para `production`, com aprovação de ambiente no GitHub enquanto durar a migração.
- Após homologação e retirada segura do WordPress, poderá ser configurado deploy automático de produção a cada merge aprovado, se desejado.
- Usar `GitHub Environments` e secrets/vars por ambiente: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`, `DEPLOY_PORT` e `DEPLOY_PATH`.
- Preferir chave SSH de deploy com menor escopo possível. Validar host key; nunca `StrictHostKeyChecking=no`.
- Script valida um arquivo sentinela `.fluir-static-deploy` antes de `rsync --delete` e restringe diretório remoto. Isto **evita apagar o WordPress**.
- SFTP/FTPS ficam como alternativa caso SSH/rsync não estejam disponíveis no plano de hospedagem. Escolher após teste real de permissão.
- Build ocorre no GitHub; servidor **não precisa** de Node.js.

Detalhes e workflow: `docs/05_CI_CD_CPANEL.md`, `.github/workflows/site.yml` e `scripts/deploy-rsync.sh`.

## 12. Critérios de aceite

1. Projetos e Transparência estão no menu, homepage e versão mobile.
2. Uma nova entrada `.md` gera nova URL ao executar build, sem banco.
3. Não há referências ao backend WordPress nem necessidade de PHP/MySQL em produção.
4. Um projeto admite links para várias parcerias; uma parceria pode vincular vários projetos.
5. A listagem de parcerias e seus detalhes só mostram itens aprovados e publicáveis, com dados MROSC aplicáveis completos.
6. Valores liberados, metas e resultados são separados dos valores previstos.
7. Arquivos particulares e rascunhos não são copiados para `dist/`.
8. Preview de homologação acessível sem tocar no WordPress atual.
9. As URLs antigas são mapeadas e verificadas com redirects 301 após migração.
10. Build `npm ci && npm run build` e verificações automáticas passam no GitHub.
11. **Responsividade (320–1440 px), WCAG 2.2 AA e busca na lupa do menu desktop/mobile** estão homologados com testes documentados.
12. PDFs públicos aparecem na busca por fichas HTML e recebem revisão de privacidade e acessibilidade.
13. Modal de busca abre e fecha por teclado, mantém foco e não indexa rascunhos.
14. Deploy nunca executa exclusão indiscriminada na pasta atual do WordPress.

## 13. Etapas

**0. Inventário WordPress** → backup/cPanel, export WXR, uploads, slugs, plugins, formulários.  
**1. Fundação Astro** → collections, schemas, tema, SEO, CI.  
**2. Institucional** → homepage, atuação, páginas, navegação.  
**3. Projetos** → listas/detalhes, notícias, indicadores e parcerias relacionadas.  
**4. MROSC** → listas/detalhes, documentação, validação legal dos `.md`.  
**5. Migração e homologação** → conteúdo real, assets, imagens com permissão, redirects e QA.  
**6. Publicação controlada** → backup final, aprovação institucional, migração de docroot, produção e monitoramento.

**O MVP obrigatoriamente inclui Projetos e Transparência, não apenas páginas institucionais.**

## Referências

- Astro Content Collections: https://docs.astro.build/en/guides/content-collections/
- Build e deploy Astro: https://docs.astro.build/en/guides/deploy/
- Pagefind: https://pagefind.app/docs/
- Component UI/modal: https://pagefind.app/docs/components/modal/
- WCAG 2.2: https://www.w3.org/TR/wcag/
- GitHub Environments: https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments
- cPanel SSH: https://docs.cpanel.net/cpanel/security/ssh-access/
- cPanel SFTP: https://docs.cpanel.net/knowledge-base/ftp/how-to-configure-your-sftp-client/
- Lei 13.019 atualizada: https://www2.camara.leg.br/legin/fed/lei/2014/lei-13019-31-julho-2014-779123-normaatualizada-pl.html


## 15. Correspondência com o WordPress existente (capturas recebidas)

A auditoria de nove páginas distintas e a extração das URLs estão documentadas em `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md` e `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`. Esses arquivos **complementam** fontes externas, mas não substituem export WXR nem backup de uploads.

### Conteúdos a migrar na fase 1

- **História e missão:** textos visíveis nas capturas 011, 013 e 014, já transcritos como rascunhos em `sementes_conteudo/`.
- **Equipe:** três perfis com fotos e biografias (captura 012); recuperar os originais e validar cargo/nome pelo documento de eleição vigente.
- **Governança:** organograma e declaração do site sobre custeio de equipe (016); publicar como texto/HTML acessível, após revisão dos dados e nota legal, e manter documento aprovado.
- **Transparência:** quatro links de documentos institucionais; demonstrativos agrupados por 2022, 2023, 2024, 2025; lista nominal da diretoria e dois cards de projetos (017). **O conteúdo dos acordeões fechados não foi capturado.**
- **Projetos:** Raias do Amanhã e Festival das Minas terão área dedicada no topo do menu, páginas completas e relação com notícias e instrumentos específicos (011, 017, 018).
- **Notícias:** dez matérias identificadas na primeira página da listagem, com link para a página 2; usar `docs/12_NOTICIAS_IDENTIFICADAS.csv` para rastrear a migração e reconstituir os corpos integrais pelo WordPress.
- **FAQ:** seis perguntas identificadas, **sem respostas capturadas** (015/019); nunca publicar respostas inventadas.
- **Contato:** formulário existente com nome/e-mail/telefone/mensagem, horário e endereço; a versão estática exige endpoint externo seguro e autorizado, ou canal de contato direto até que o serviço esteja operacional (020).

### Dados discrepantes que não devem ser replicados automaticamente

- **Telefone confirmado em 05/11/2026:** (62) 99644-0254 será o único número do novo site, inclusive para WhatsApp. Gerar os links `tel:+5562996440254` e `https://wa.me/5562996440254` a partir de uma configuração Markdown única. Os links incorretos extraídos das capturas são estritamente evidência histórica, **não devem ser copiados para a implementação**. Consultar `docs/14_CONTATO_UNICO.md`.
- O rodapé usa a expressão `Fluir Experiências`, enquanto as páginas são do `Instituto Fluir`. Validar assinatura institucional desejada.
- A página de Transparência declara 2025 como período de patrocínio privado direto, mas o Instituto possui outras notícias e anos com mecanismos públicos. Classificar **por parceria e exercício**, não por uma nota genérica do site.
- A nota do organograma sobre não custear pessoal com recursos públicos contém `até a presente data` e menção a `Portaria 115`: sujeita a revisão jurídica e contábil, com data de referência, antes de republicação.
- O conteúdo da notícia Raias de dezembro de 2025 informa **43 crianças atendidas** e meta **300 para 2026**; não assumir que a meta foi atingida, nem extrapolar resultados de documentos não obtidos.

### Critérios adicionais de aceite

1. Novo menu contém item **Projetos** no primeiro nível, sem misturar projeto e prestação de contas.
2. Rotas antigas documentadas são preservadas ou possuem 301 testados conforme `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`.
3. Busca encontra **ambos os projetos**, as dez notícias migradas, o organograma em HTML e fichas de documentos públicos; conteúdo `draft: true` não aparece.
4. FAQ com seis perguntas contém apenas respostas originalmente recuperadas/aprovadas; `<details>` e `<summary>` funcionam com teclado.
5. Links de contato exibem o número **aprovado** e `href` que encaminha ao mesmo número.
6. Documentos do WordPress jamais são considerados existentes apenas pela captura de um botão; cada arquivo requer inventário, revisão e publicação própria.
7. O site continua utilizável em celular/teclado, mesmo sem JavaScript opcional, exceto os componentes que comprovadamente dependam dele (por exemplo, busca modal).
