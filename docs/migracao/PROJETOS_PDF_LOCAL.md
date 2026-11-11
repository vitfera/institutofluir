# Projetos do PDF de referência local

Leitura em 11/11/2026. Fonte: `Projetos Instituto Fluir.pdf`, duas páginas,
fornecido pelo responsável com instrução expressa para não comitar o arquivo.

SHA-256: `697a85fc0116b364cc8817abc0485f2090acc0f18b3259fbab8d52d427780f96`.

O original está ignorado por regra específica na raiz do `.gitignore`. O
contexto Docker permite somente entradas da aplicação e não inclui esse PDF.
O site executa com os Markdown derivados, sem depender do arquivo original.

## Registros preparados

| Projeto | Página da fonte | Tratamento |
| --- | --- | --- |
| Raias do Amanhã | 1 | Página de revisão do planejamento de 2027; projeto público existente preservado |
| Laço Azul | 1 | Novo projeto em rascunho; previsão para junho de 2027 em Goiânia |
| Cine Fluir | 1 | Novo projeto em rascunho; apresentação institucional de uma proposta contínua de audiovisual |
| Fluir Lab | 2 | Novo projeto em rascunho; programação prevista para 17 e 18 de junho de 2027 em Goiânia |
| Batuquinho | 2 | Novo projeto em rascunho; Pic Nic previsto para maio e festival para julho de 2027 em Goiânia |

O documento se apresenta como uma carteira disponível para apoio por emenda
parlamentar. Não comprova repasse, contratação, parceria celebrada ou execução
concluída. Por isso, não foram criadas parcerias jurídicas, repasses ou indicadores
de resultados a partir dele.

As 300 crianças do Raias e as 400 vagas do Fluir Lab são metas/previsões para
2027. Datas parciais permanecem no texto como previsões; não foram completadas
artificialmente com dias de início ou fim. As áreas dos projetos preservam as
denominações do PDF.

O Fluir Festival 2027 aparece como contexto do Fluir Lab, sem ficha própria no
documento. Ele não foi confundido com Festival das Minas nem cadastrado como
um projeto adicional sem informações suficientes.

O cabeçalho do PDF traz contato histórico e nome de representante legal. Esses
dados não atualizaram o site: continuam valendo o WhatsApp e o e-mail confirmados
na configuração Markdown. Nenhuma imagem foi extraída ou atribuída aos projetos.

## Conferência local

Os quatro cadastros estão em `src/content/projetos/`, com `draft: true` e sem
destaque na home. No modo dev, o catálogo lista seis projetos e os novos cartões
mostram o selo de revisão. O build mantém somente os dois projetos públicos.

O planejamento do Raias está em
`src/content/paginas/raias-do-amanha-planejamento-2027.md`, acessível em
`/revisao/paginas/raias-do-amanha-planejamento-2027/` no modo dev. Ele preserva
o cadastro existente do projeto e fica fora do build, do sitemap e da busca.

## Verificações realizadas

- Check sem erros, avisos ou hints; 31 testes Node, dez de revisão e 13 estáticos
  passaram, assim como a publicação sintética.
- Build verificado: 24 HTMLs e 22 páginas no Pagefind, sem as quatro novas rotas
  ou a página de planejamento de 2027.
- Docker reconstruído e saudável em 3018. O PDF não existe no contêiner, em
  public/ ou dist/ e seu caminho HTTP retorna 404; o hash do original permaneceu
  igual ao registrado acima.
- Catálogo e quatro páginas novas responderam 200 em cinco larguras entre
  320 e 1440 px, sem overflow. Os quatro filtros de área selecionaram o projeto
  correspondente e o índice de revisão incluiu os novos registros.
- Axe não apontou violações nas regras selecionadas em Projetos e Fluir Lab.
  Essa verificação não substitui a homologação manual de acessibilidade.

Relatório e capturas locais em `.cache/projetos-pdf-20261111/`; para o celular,
foram conferidas capturas por trecho da página. A revisão estática do diff não
encontrou problemas acionáveis.
