# QA de responsividade, navegação e acessibilidade

Atualização de 07/11/2026: botão Libras global restaurado. Dez testes do build,
sete de revisão e publicação sintética passaram; o serviço oficial abriu e
fechou em localhost, com retorno de foco. Os testes do controle local incluem
320/375/1440 px, ausência de rede externa antes do clique, falha/nova tentativa
e acesso sem JavaScript. Escopo, fontes e limites em
[INTEGRACAO_VLIBRAS.md](INTEGRACAO_VLIBRAS.md). A rodada ampliada abaixo continua
sendo um registro de 06/11 e não equivale à homologação manual completa.

Atualização após a rodada abaixo: a classificação por categoria separou o
acervo em 24 matérias, dois posts de Projetos e um Edital. Sete testes de revisão
e seis do site estático foram repetidos, incluindo imagens, destinos, duas
páginas de 12, filtros, mobile e axe. O script `qa-local.mjs` foi atualizado
para essa seleção; a rodada histórica de 131 verificações abaixo antecede
essa mudança. Ver [classificação](migracao/CLASSIFICACAO_POSTS.md).

Data: 06/11/2026. Auditoria local com Chrome real em modo headless, Playwright e
axe-core. Escopo: site estático de preview e conteúdos em revisão no servidor
de desenvolvimento. Nenhum staging, deploy ou formulário externo foi acionado.

## Conferência de 10/12/2026

- O zoom nativo do Chrome foi ajustado em um perfil temporário. As 12 rotas
  conferidas passaram a 200% e 400%, com larguras úteis de 640 e 320 pixels
  CSS e sem rolagem horizontal da página.
- Foram executados 14 cenários de teclado, árvore de acessibilidade e toque
  emulado. Busca, menu, FAQ e galeria responderam aos controles de teclado.
- O modal de busca agora contém uma região de status para a contagem e a
  ausência de resultados. Os anunciadores globais ficavam fora do diálogo
  ativo e eram ignorados pelo Chrome. A conferência da árvore encontrou o
  texto do resumo na região de status dentro do diálogo.
- O VoiceOver instalado estava desativado e a sessão não tinha acesso para
  automação de teclado ou captura no macOS. Nenhum celular foi detectado pelo
  Xcode ou por USB. A leitura com tecnologia assistiva real e os testes em
  celulares físicos permanecem pendentes.

## Aceite da rodada seguinte

O responsável autorizou prosseguir com a etapa de acessibilidade aceita
com base nas verificações de teclado, toque emulado e zoom nativo registradas.
A execução com leitor de tela real e em celulares físicos foi dispensada
nesta rodada. Esses testes permanecem sem evidência de execução.

A nova conferência de teclado e árvore de acessibilidade cobriu 14 cenários.
A página de busca recebeu um nome próprio para a navegação dos atalhos.
O Chrome passou a distinguir os atalhos do menu principal na árvore
de acessibilidade.

## Resultado final

Rodada `2026-11-06T08-00-16-396Z`: **131 verificações passaram, zero falhas**.
Foram percorridas as 21 rotas do sitemap do build de 23 HTMLs, mais busca,
página 404 e oito amostras de conteúdo local. Evidências e JSON estão em
`.cache/qa/2026-11-06/2026-11-06T08-00-16-396Z/`.

Os três achados iniciais foram corrigidos e reconferidos:

| Achado | Evidência de correção |
| --- | --- |
| Favicon 404 | Ícone PNG referenciado pelo HTML respondeu 200; nenhum erro de favicon no console |
| Fechar busca oculto | Botão visível com alvo 44×44; clique fecha o modal, Escape e retorno de foco continuam funcionando |
| Headings h1 → h3 | Varredura dos 27 artigos em revisão não encontrou salto de nível |

A pontuação técnica observada passou de 94,2 para 100/100 na rubrica parcial
descrita abaixo. Isso não aprova os itens manuais pendentes nem declara
conformidade integral WCAG.

A única mensagem de erro do console foi o HTTP 404 intencional de
`/qa-rota-inexistente-2026/`, usado para conferir a página de orientação.
Nenhuma falha de requisição foi observada. Os arquivos e páginas de rascunho
continuaram respondendo 404 no preview estático.

Uma rodada intermediária foi interrompida uma vez durante análise do modo dev
com `Execution context was destroyed, most likely because of a navigation`.
A reprodução isolada passou e a rodada final completa não reproduziu a
interrupção. O auditor foi adaptado para conferir somente imagens visíveis da
página atual da nova paginação, preservando a verificação dos 27 artigos.

## Recursos novos reconferidos

- Paginação das 27 notícias em 12 + 12 + 3 entradas, sem duplicação.
- Categoria global Edital, interseção sem resultados em 2025 e restauração
  para 2026; URL, recarregamento e botão Voltar preservam estado.
- Links de paginação continuam funcionando sem JavaScript.
- Seis respostas de FAQ operadas com Enter/Space.
- Catálogo de 29 fichas: todas responderam 200 no ambiente local. Os PDFs
  disponíveis mantêm o fluxo de abertura. A suíte de revisão também abriu os
  29 PDFs e conferiu os hashes das versões atuais.
- Axe e reflow em 375 px também foram executados na governança com organograma
  HTML, parceiros em revisão e detalhe real do Festival das Minas em rascunho.
- Atraso de 800 ms no módulo de busca não bloqueou menu/fechamento. Falha
  simulada no JavaScript da busca preservou link alternativo e menu.

## Conferência complementar dos projetos

Após as últimas alterações, os detalhes Raias do Amanhã e Festival das Minas
foram conferidos em 320, 375 e 1440 px: seis combinações passaram, sem overflow,
com capas carregadas e descrições presentes. Axe passou em 27 regras nas duas
larguras móveis e em 28 regras no desktop. JSON e capturas estão em
`.cache/qa/2026-11-06/projetos-final/`.

Na rodada `2026-11-06T07-58-31-944Z`, o contexto da análise de `/noticias/` foi
interrompido por recarregamento do modo dev. Após reiniciar e aquecer o servidor,
sem outro servidor de revisão simultâneo, a rodada completa acima passou.

## Rodada inicial

Comando reproduzível, após `npm run build`, com preview na porta 4325 e dev na
4321:

```bash
node scripts/qa-local.mjs
```

As URLs podem ser alteradas por QA_PREVIEW_URL e QA_DEV_URL. O script mantém
JSON e capturas em `.cache/qa/2026-11-06/<instante>/`, fora do versionamento.

Na rodada `2026-11-06T06-17-18-281Z`, 116 de 118 verificações passaram. Foram
percorridas as 20 rotas do sitemap, busca e página 404; todos os links internos
encontrados responderam. Axe não encontrou violações nas regras A/AA
selecionadas nessas páginas e em quatro páginas locais com notícias/documentos.
Os resultados incompletos do axe permanecem no JSON e exigem revisão humana.

## Achados enviados para correção

| ID | Gravidade | Reprodução e resultado observado | Evidência |
| --- | --- | --- | --- |
| QA-001 | Baixa | Abrir início em uma sessão nova. O navegador requisita `/favicon.ico`, recebe 404 e registra erro de recurso no console. O mesmo ocorre no modo dev. | Console com URL de origem no audit.json; captura issue-1.png |
| QA-002 | Média | Abrir a lupa. O botão com nome acessível `fechar` está com `display: none` e área 0×0; não há controle explícito visível para fechar com mouse/toque. Escape funciona. | modal-viewport.png e issue-2.png |
| QA-003 | Baixa | Seis notícias em revisão começam os subtítulos com h3 depois de h1, sem h2 intermediário. | Varredura do DOM dos 27 artigos; lista abaixo |

Notícias com salto h1 → h3:

- esporte-e-primeira-infancia-investir-no-comeco-e-transformar-o-futuro
- hora-de-correr-juntos-por-que-goias-precisa-ampliar-suas-redes-de-apoio-ao-esporte-e-como-podemos-fazer-isso-agora
- muito-alem-da-linha-de-chegada-o-poder-transformador-das-corridas-de-rua
- instituto-fluir-desenvolve-projeto-circuito-food-run-2026-para-inscricao-na-lei-de-incentivo-ao-esporte
- food-run-a-corrida-mais-saborosa-de-goiania
- instituto-fluir-obtem-certificacao-18-e-18-a-do-ministerio-do-esporte-e-amplia-sua-atuacao-no-incentivo-ao-esporte-nacional

Os três achados foram comunicados ao agente responsável pela implementação e
foram resolvidos na rodada final acima. Este auditor não modificou o aplicativo.

A pontuação técnica inicial segundo a rubrica da skill QA é 94,2/100:
console 70, links 100, visual 100, funcional 100, UX 92, performance 100,
conteúdo 97 e acessibilidade automática 100, com pesos de 15/10/10/20/15/10/5/15%.
A nota é limitada às verificações executadas; os itens manuais abaixo não
recebem aprovação por essa pontuação.

## Cobertura efetivamente executada

- Larguras 320, 360, 375, 390, 768, 1024 e 1440 CSS px nas páginas início,
  institucional, projetos, detalhe Raias do Amanhã, transparência, busca e
  contato: sem overflow horizontal global.
- Orientação 812×375 e 1280×720 e ampliação do tamanho da fonte para 200% em
  sete páginas: sem overflow global. A viewport de 320 px verifica reflow
  equivalente a 400% em uma janela de 1280 px; não é prova de zoom nativo.
- Primeiro Tab no link Pular para o conteúdo; Enter leva o foco ao main.
- Menu mobile operado com Enter, Space, Tab e Escape, com aria-expanded e
  retorno do foco ao acionador verificados.
- Lupa visível em todas as larguras; abertura por Enter, resultados reais para
  Raias, foco do campo, Tab/Shift+Tab, Escape e retorno ao acionador.
- Movimento reduzido: nenhuma animação ativa observada na home sob a
  preferência `prefers-reduced-motion: reduce`.
- Navegação sem JavaScript: menu e link de busca disponíveis, com navegação
  real até Projetos.
- Notícias com capa/galeria, ficha DRE 2025 e transparência na revisão local;
  imagens carregadas e PDF real aberto com 47.706 bytes.
- URL inexistente retorna HTTP 404 com a página de orientação; o arquivo
  `/404.html` diretamente acessado retorna 200, comportamento esperado para
  um arquivo estático existente.

O teste inicial de contenção de foco foi refinado: o Chrome permite Tab até a
barra do navegador; nesse instante document.hasFocus() é false. Isso não foi
classificado como fuga para o fundo da página. Os elementos do fundo não
receberam foco enquanto o dialog modal estava aberto.

O campo de busca possui o nome acessível padrão `Pesquisar` e o placeholder
`O que você procura?`. Essa divergência textual da especificação não foi
confundida com ausência de nome acessível.

## Limites da homologação

Esta auditoria não declara conformidade WCAG 2.2 AA. Continuam necessários:

| Verificação | Evidência disponível | Próxima ação e responsável |
| --- | --- | --- |
| VoiceOver/NVDA real | DOM, foco e axe registrados | Responsável pela homologação executar leitor de tela nas jornadas listadas |
| Zoom nativo 200%/400% | Fonte ampliada e reflow em 320 px testados | Responsável pela homologação conferir zoom do navegador em desktop |
| Dispositivos físicos | Chrome com viewports móveis | Responsável pela homologação testar Safari/iOS e Chrome/Android reais |
| PDFs acessíveis | Fichas HTML e arquivos locais disponíveis | Revisão documental por arquivo e alternativa equivalente quando necessária |
| Detalhe de parceria real | Template real em rascunho e fixture sintética aprovados no QA técnico; nenhuma parceria real liberada | Conferir os dados institucionais/contábeis antes de publicar |
| Publicação editorial e direitos de imagem | Conteúdo completo em revisão | Responsável institucional aprovar entradas e imagens individualmente |

Os resultados locais são evidência técnica para a validação final; não
substituem a aprovação institucional nem a criação posterior de staging.
