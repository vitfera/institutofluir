# Projetos e transparência — implementação local

Conclusão local de 06/11/2026: há 29 fichas e arquivos selecionados no projeto,
incluindo 15 cópias de consulta saneadas. Os dois instrumentos recuperados
permitiram preparar a parceria real `festival-das-minas-986985-2025` em rascunho,
relacionada ao projeto e aos documentos. Os conflitos entre termo e plano e a
falta de dados atuais de repasses/contas/equipe impedem sua publicação.
Em dev, seus campos são exibidos como em conferência, sem converter pendência
em não aplicabilidade ou zero. Ver VALIDACAO_LOCAL_FINAL.md e o relatório
de instrumentos em docs/migracao/INSTRUMENTOS_PENDENTES.md.

Data: 05/11/2026. Escopo: etapa 4 do plano local, sem publicação ou deploy.

Atualização de 06/11/2026: os 27 PDFs foram copiados para
src/assets/documentos/ e vinculados às fichas por hash/tamanho. Com npm run dev,
as listagens de transparência e documentos incluem esses rascunhos para revisão
e os PDFs podem ser abertos localmente. O build mantém a exclusão dos pendentes.
O relato da etapa 4 abaixo registra a condição anterior à recuperação.
Ver [recuperação de mídias](migracao/RECUPERACAO_MIDIAS.md).

## Projetos

As rotas `/projetos/raias-do-amanha/` e `/projetos/festival-das-minas/`
apresentam apenas informações institucionais neutras confirmadas nas fontes
fornecidas. Não exibem datas de execução, indicadores, repasses, resultados ou
fotografias ainda não aprovados. Os textos de execução importados do WordPress
permanecem em rascunhos separados da coleção de notícias.

A listagem oferece filtro por área quando há mais de uma área. Sem JavaScript,
todos os projetos continuam visíveis e os links permanecem funcionais.

Os detalhes relacionam notícias, documentos e parcerias somente quando os
registros estão publicados. Projetos e parcerias mantêm relações múltiplas por
slug, com consulta também do vínculo inverso.

## Transparência e documentos

Foram criadas as rotas de transparência geral, institucional, relatórios,
parcerias e documentos. Como não há documentos ou instrumentos aprovados para
esta versão, as listagens exibem mensagens explícitas de disponibilidade após
revisão. Não foi criada parceria pública de demonstração.

Os 27 registros do catálogo `docs/migracao/documentos-recuperados.csv` originaram
27 fichas Markdown com `draft: true`, `approved: false` e `file: null`. Nenhum
PDF foi copiado do backup para `public/`. Ano de referência só foi preenchido
quando explicitamente presente no título de origem. Os vínculos de projeto e
parceria permanecem vazios até conferência documental.

O template de parceria apresenta instrumento, órgão, assinatura, identificação
da OSC, objeto, valor global separado das liberações, fonte de cada repasse,
situação e datas de contas, conclusão, aplicabilidade da equipe, exercício,
funções, remunerações e data/fonte de conferência. Valores nulos são identificados
como não registrados e não são convertidos em zero.

Todas as rotas de detalhe e listagens filtram `draft: true`. As fichas de
documentos servirão de HTML indexável depois de aprovadas; não foi presumida
indexação do conteúdo binário dos PDFs.

## Verificações executadas

- Sete testes MROSC com fixtures inteiramente sintéticas em `tests/mrosc.test.ts`.
- A primeira execução confirmou cinco comportamentos e encontrou duas falhas:
  justificativas em branco eram aceitas e alternativa HTML protocol-relative
  era aceita. O schema foi corrigido no fluxo principal e os sete testes passaram.
- `npm run check`: zero erros, avisos ou sugestões de diagnóstico em 29 arquivos.
- `npm run build`: vinte páginas estáticas geradas com sucesso no momento da
  conferência, incluindo as duas páginas de projetos. Coleção de parcerias
  vazia produz avisos informativos do Astro.
- Conferência de ausência das 27 rotas de documentos em rascunho em `dist/` e
  de ausência de PDFs em `public/`.

A revisão do conteúdo dos PDFs, a validação institucional, os testes manuais
com leitor de tela e a homologação completa de acessibilidade continuam
pendentes. Esta implementação não declara conformidade jurídica ou WCAG.
