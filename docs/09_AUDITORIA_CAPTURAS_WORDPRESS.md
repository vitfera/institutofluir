# Auditoria das capturas do site WordPress — Instituto Fluir

**Atualização:** 05/11/2026  
**Base documental:** 10 arquivos `FireShot Capture 011` a `020`, versão `(1)`, enviados pelo responsável pelo site.  
**Abrangência efetiva:** 9 páginas distintas (015 e 019 são duplicatas da FAQ).  
**Método:** leitura visual das capturas de páginas completas + extração **dos hiperlinks codificados no PDF** (sem acesso ao WordPress, sem acesso aos arquivos originais de mídia).  
**Nível de evidência:** presença visual e URLs são confirmadas; status de funcionamento de formulários, exatidão cadastral, arquivos atrás dos botões, acessibilidade e páginas internas **não** foram testados.

> ATENÇÃO: são **PDFs de capturas de tela**, e não os PDFs originais de estatuto, atas, demonstrativos, organograma ou relatórios. Os botões de download vistos nos screenshots indicam que esses arquivos existem ou existiram no WordPress, **não** significam que os arquivos tenham sido recebidos.

## 1. Inventário página por página

| Captura | Página | Rota antiga extraída dos hiperlinks | Conteúdo efetivamente visível | Tratamento no novo site |
|---|---|---|---|---|
| 011 | Início | `/` | Hero gráfico/identidade, links Nossa História/Nossa Cultura, textos de História e Missão, três notícias recentes relacionadas a Raias do Amanhã, rodapé e ferramentas flutuantes | Home editorial com destaque para projetos, resultados confirmados, atuação, notícias e transparência; preservar identidade sem copiar limitações de layout |
| 012 | Nosso Time | `/nosso-time/` | Gabrielle Carvalho (Presidente), Bruno Roberto (Diretor Administrativo e Financeiro), Anne Borges (Secretária), fotografias e biografias extensas | Perfis acessíveis em cards com descrição, biografia, função; confirmar direitos das fotos e nomes completos com a ata vigente |
| 013 | Nossa História | `/nossa-historia/` | Histórico de fundação (16/02/2022), áreas de atuação, transformação desde 2024 | Migrar texto integral após revisão para `/institucional/historia/` e configurar 301 da rota antiga |
| 014 | Nossa Cultura | `/nossa-cultura/` | Missão institucional e **sete** objetivos listados | Migrar missão e objetivos sem inventar visão ou valores que não constam na captura |
| 015 | FAQ | `/faq/` | Seis perguntas fechadas em acordeão; respostas não visíveis | Manter FAQ com `<details><summary>`, após recuperar as seis respostas pelo WordPress |
| 016 | Institucional | `/institucional/` | Organograma (Assembleia Geral, presidência, secretaria, diretor financeiro, Conselho Fiscal titular/suplente); nota sobre não custeio do pessoal por recursos públicos; botão PDF | Criar organograma em HTML semântico + SVG acessível opcional e documento; tratar nota de custeio como declaração a ser revisada, datada e contextualizada |
| 017 | Transparência | `/transparencia/` | Introdução à transparência e ao MROSC, identificação/CNPJ/endereço, finalidade social, 4 documentos institucionais, diretoria e mandatos, demonstrativos 2022–2025 em acordeões fechados, cards de 2 projetos | Separar governança institucional, demonstrações e parcerias públicas; criar detalhes por instrumento e vincular projetos |
| 018 | Notícias | `/noticias/` | **10 posts visíveis** na 1ª página, categorias, datas, autores, previews, barra de pesquisa, comentários, arquivos de meses, paginação para a página 2 | Migrar metadados, corpo completo e imagens via export WordPress; depois converter postagens em `.md` e redirecionar URL antiga |
| 019 | FAQ (duplicata) | `/faq/` | Mesma captura da 015; nenhuma resposta expandida | Descartar duplicação no inventário de conteúdo |
| 020 | Contato | `/contato/` | Formulário com nome, e-mail, telefone, mensagem; telefone, e-mail, endereço e horários | Formulário exige provedor seguro ou solução de contato sem formulário; conferir contatos e LGPD |

## 2. Navegação e recursos atuais identificados

- Menu primário: **Home**, **Sobre Nós** (dropdown), **Institucional**, **Transparência**, **Notícias**, **FAQ**, **Contato** e **lupa**.
- O submenu 'Sobre Nós' se relaciona às páginas Nossa História, Nossa Cultura e Nosso Time (confirmadas em links de rodapé, mas a abertura do submenu não está capturada).
- **Não há link 'Projetos' no menu primário da captura.** Os dois cards de projeto aparecem na página de Transparência e os posts aparecem em Notícias.
- Rodapé: logo, WhatsApp, e-mail, links institucionais e assinatura `© 2026 · Fluir Experiências`, cuja relação com a razão/nome `Instituto Fluir` deve ser revisada.
- Ícones flutuantes de acessibilidade aparecem visualmente; a presença deles **não comprova conformidade WCAG** nem a funcionalidade dos recursos.
- Notícia com busca no **sidebar** e lupa no cabeçalho. O novo requisito é **busca global acessível no cabeçalho** (desktop/mobile) indexando páginas, projetos, notícias, parcerias e fichas HTML de documentos.
- Screenshots retratam a página em largura desktop: **não são evidência** de funcionamento mobile, navegação por teclado, leitor de tela nem de submissão de formulário.

## 3. Identificação institucional localizada na página de Transparência

Fonte: captura 017; valores **como exibidos**, a validar antes de publicar.

- Instituição: Instituto Fluir.
- CNPJ: **45.574.799/0001-68**.
- Natureza jurídica declarada: associação privada sem fins lucrativos.
- Fundação: **16/02/2022**.
- Endereço: Alameda Couto Magalhães, s/n, Quadra 72, Lote 1/2, Sala 09, Setor Pedro Ludovico, Goiânia/GO, CEP 74825-040.
- Funcionamento: segunda a sexta, das **10h às 18h**.
- E-mail: **contato@institutofluir.org.br**.
- Telefone/WhatsApp exibido: **(62) 99644-0254**.
- Diretoria: cargos, titulares e suplentes cadastrados no site, com mandato anunciado até **05/09/2028**; conferir nomes completos com Ata Eletiva 2024 e atualização estatutária antes da publicação.

### Contato oficial confirmado após a auditoria (05/11/2026)

O responsável definiu **(62) 99644-0254** como **único número oficial**, para telefone e WhatsApp. Os links extraídos dos PDFs refletem um erro do WordPress antigo e são mantidos apenas no inventário bruto como **evidência histórica**; **jamais reutilizá-los no novo site**. Gerar todos os `href` de uma fonte única Markdown: `tel:+5562996440254` e `https://wa.me/5562996440254`. Ver `docs/14_CONTATO_UNICO.md`.

## 4. Governança e documentos visíveis

A captura 017 exibe botões com os títulos:

1. **Estatuto Social** → `/download/estatuto-social/`
2. **Cartão CNPJ** → `/download/cartao-cnpj/`
3. **Ata Eletiva 2021** → `/download/ata-eletiva-2021/`
4. **Ata Eletiva 2024** → `/download/ata-eletiva-2024/`

A captura 016 exibe **Organograma Instituto Fluir** → `/download/organograma-instituto-fluir/` (a interface indica '1 arquivo(s) · 90.12 KB', mas esse é o tamanho exibido no WordPress, **não** o tamanho de um PDF fornecido nesta conversa).

A captura 017 também exibe acordeões de **Demonstrações Contábeis e Financeiras — 2025, 2024, 2023 e 2022**. Como estão fechados, **não sabemos quantos relatórios ou PDFs contém**. Os IDs das âncoras estão registrados no arquivo `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`.

**Ação:** exportar a biblioteca `wp-content/uploads`, os arquivos da solução de downloads do WordPress e os itens escondidos nos acordeões. Conferir necessidade de disponibilizar versões HTML acessíveis ou PDFs com estrutura textual selecionável e marcação adequada.

## 5. Projetos e financiamento — separar as dimensões

### Raias do Amanhã

- Card do projeto em Transparência: `/projetos/raias-do-amanha/`.
- Matéria publicada em **03/09/2026**, na coluna Notícias, exibe a expressão `Tipo de Recurso: Patrocínio privado`, indica doações, execução em andamento, recebimentos/comprovantes e relatório fotográfico de 2025. **Isto é um excerto de post, não comprovação da existência ou integridade de anexos**.
- Outras matérias distinguem **43 crianças atendidas em 2025**, previsão de ampliar vagas para **300 em 2026** e início com **45 vagas** em outro momento; são medidas diferentes, **não converter meta em realizado**.
- Há notícia referente a projeto aprovado em edital de esporte e notícia sobre possível emenda municipal, que exigem enquadramento e comprovação separados; não presumir que sejam o mesmo instrumento de financiamento.

### Festival das Minas

- Card do projeto em Transparência: `/projetos/festival-das-minas/`.
- Post de **03/09/2026** menciona **termo de fomento por emenda federal**, plano de trabalho ajustado e edital de cotação eletrônica; os nomes de arquivo estão visíveis no resumo, mas **esses arquivos não foram entregues**.
- Outra publicação de **06/07/2026** apresenta a edição de 2026, articulada a produção cultural, empreendedorismo, economia criativa, formação e mobilização social.
- Publicação de **27/01/2026** relata **120 empreendedoras** associadas à iniciativa. Verificar se o número é meta de expositores, participação esperada ou resultado medido.

**Regra editorial:** o projeto em `/projetos/` explica o que faz; cada instrumento jurídico de fomento, colaboração, convênio, patrocínio ou doação recebe classificação própria. **Aplicar o art. 11 do MROSC somente às parcerias abrangidas**, sem tratar todo patrocínio privado como termo de fomento.

## 6. Texto de Transparência — observações jurídicas

- A captura 017 declara que os projetos do **exercício de 2025** tiveram patrocínio privado direto, sem captação de recursos públicos **no período**. Isso é uma **declaração do site**, não uma auditoria externa. Não repetir de modo absoluto para todo projeto e todo ano sem validar registros contábeis e jurídicos.
- O texto reconhece operações em **outros exercícios e projetos** com mecanismos de fomento público e menciona a **Lei 13.019/2014**, emendas parlamentares, Lei Rouanet e LAI. Não confundir esses regimes jurídicos entre si.
- A página 016 traz declaração de ausência de custeio do quadro de pessoal por recursos públicos `até a presente data`, sem data explícita no próprio parágrafo e com referência a `Portaria 115`. No novo portal, a declaração deve ser **datada, contextualizada, vinculada ao instrumento/competência pertinente e validada pelo jurídico/contábil**; não convertê-la em afirmação permanente.
- Os dados do art. 11 da Lei 13.019/2014 exigem no mínimo data e instrumento/órgão, OSC/CNPJ, objeto, valores totais e liberados quando cabível, situação da prestação de contas (datas e resultado), e remuneração de equipe financiada por recursos da parceria quando aplicável.

## 7. Perguntas frequentes (respostas não capturadas)

1. Quais são as áreas de atuação do Instituto Fluir?
2. Qual o significado do nome Instituto Fluir?
3. O Instituto Fluir possui fins lucrativos?
4. Qual o horário de funcionamento do Instituto Fluir?
5. Qual o endereço da Sede Administrativa?
6. Quando foi fundado o Instituto Fluir?

**Recuperar respostas reais do WordPress antes de publicar;** não completar as respostas por dedução, mesmo quando dados semelhantes apareçam em outras páginas.

## 8. Acessibilidade, dispositivos e formulário — diagnóstico limitado

Não avaliáveis a partir das capturas desktop: comportamento de navegação mobile, acessibilidade por teclado, semântica HTML, nomes de controles em leitores de tela, contraste calculado, estrutura dos títulos, campos `label`, alternativos de imagens, funcionamento de busca ou dos formulários.

Implementar e testar desde o início:

- Layout mobile-first (320, 375, 768, 1024, 1440 px), zoom 200% e reflow 400%, sem scroll horizontal desnecessário.
- **WCAG 2.2 AA como meta, não selo automático**: landmarks, foco, navegação por teclado, alvos de toque, diálogo de busca com foco gerenciado, `aria` apropriado, `prefers-reduced-motion` e conteúdo multimídia acessível.
- Busca Pagefind no menu, indexando somente conteúdo público e HTML de fichas de documentos; não prometer busca integral no binário de PDFs.
- Formulário de contato: adaptar para provedor real e seguro, ou inicialmente usar canais de contato já verificados. Não produzir botão `Enviar` decorativo/falso; informar finalidade de tratamento e política de privacidade.
- Fotos de beneficiários, especialmente crianças: conferir autorizações, minimização de dados e direitos de uso antes da publicação.

## 9. Pendências impeditivas para inventário completo

1. Exportação `Ferramentas > Exportar > Todo o conteúdo` (WXR XML) e `wp-content/uploads`.
2. Backup dos plugins de formulários, gestão de downloads/arquivos e campos personalizados; arquivos eventualmente fora da biblioteca padrão do WordPress.
3. Conteúdo integral das **10** notícias visíveis, **segunda página e demais arquivos**, incluindo categorias/autores/datas/imagens.
4. Respostas completas das **6** perguntas frequentes.
5. Documentos reais dos **5** links `/download/` + todos os itens escondidos nas demonstrações financeiras.
6. Comprovação de planos de trabalho, valores liberados e status de prestações de contas das parcerias públicas.
7. Identidade visual original do Fluir (arquivos SVG/PNG, tipografias e direitos de uso), fotos originais e créditos.
8. Testes reais em celular, acessibilidade, busca antiga, redirecionamentos e mecanismo de contato.
9. Concluído em 05/11/2026: telefone oficial único **(62) 99644-0254**; implementar links derivados da fonte Markdown e testar no mobile.

## 10. Arquivos complementares produzidos

- `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`: **72 URLs/hrefs distintos** recuperados de anotações de hyperlinks dos 10 PDFs; incluem 20 âncoras/interações, arquivos por data, categorias, links de documentos, posts e contato. **Não são 72 páginas de conteúdo**; esse número conta variantes, âncoras, arquivos e itens não editoriais.
- `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`: destinos propostos para rotas críticas; nenhuma regra deve entrar em produção sem confirmação do conteúdo.
- `docs/12_NOTICIAS_IDENTIFICADAS.csv`: dez notícias exibidas na primeira página da captura 018, com slugs e datas vistos nas capturas.
- `sementes_conteudo/`: textos institucionais transcritos manualmente das capturas e registrados como **rascunho de migração**, não como conteúdo já aprovado/publicado.

## 11. Fontes

Capturas anexadas pelo usuário:

- FireShot 011: página inicial.
- FireShot 012: Nosso Time.
- FireShot 013: Nossa História.
- FireShot 014: Nossa Cultura.
- FireShot 015 e 019: FAQ (duplicadas).
- FireShot 016: Institucional/organograma.
- FireShot 017: Transparência/Governança.
- FireShot 018: Notícias (primeira página).
- FireShot 020: Contato.

URLs são decodificadas dos hiperlinks anotados nos PDFs (FireShot converteu o destino original para uma URL `getfireshot.com/pdf_` com payload base64); nenhum link teve sua resposta HTTP verificada nesta análise.
