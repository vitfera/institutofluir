# Classificação dos posts por finalidade

Conferência em 06/11/2026, a partir do XML WXR local. `post_type=post` indica
o formato de armazenamento do WordPress; não comprova que a entrada seja uma
notícia. O importador anterior tratava os 27 posts publicados como notícias.

## Classificação aplicada

| Categoria de origem | Registros | Destino |
| --- | ---: | --- |
| Projetos (`projetos`, termo 49) | 2 | `/projetos/raias-do-amanha/` e `/projetos/festival-das-minas/` |
| Edital (`edital`, termo 47) | 1 | `/documentos/edital-de-cotacao-eletronica-001-2026/`, acessível por Chamamentos |
| Demais categorias editoriais | 24 | Notícias: duas páginas de 12, com 23 capas e as galerias recuperadas |

Nas 24 matérias: Esporte aparece em 17, Social em 13, Cultura em quatro,
Tecnologia em uma e Sem categoria em uma. Uma matéria pode ter mais de uma
categoria; as contagens por categoria não devem ser somadas como total de posts.
A entrada Sem categoria é uma notícia histórica de encerramento do Raias do
Amanhã. Não foi descartada nem recategorizada por ausência de uma categoria temática.

Os dois posts de Projetos contêm referências documentais; o post de Edital tem
corpo vazio no XML e remete ao documento recuperado. Não foram criados textos
de notícia para preencher essas entradas. Os outros nove posts do XML estão
com status `draft` na origem e continuam fora da seleção de importação.

A conferência individual está em [classificacao-posts.csv](classificacao-posts.csv):
27 linhas com ID WordPress, título, categorias, slugs de categoria, tipo
editorial, destino local, URL de origem e Markdown correspondente.

## Regra de manutenção

Os Markdown importados mantêm o diretório histórico `src/content/noticias/`
como acervo de origem, com `editorialType: noticia | projeto | edital` e
`categorySlugs`. Os textos, imagens, datas, vínculos e estados de revisão foram
preservados. O campo de tipo distingue finalidade editorial; não aprova publicação.
Novas entidades de projeto continuam em `src/content/projetos/`, separadas das
parcerias jurídicas.

Categorias Projetos/Edital, por nome ou slug, prevalecem sobre a seleção de
notícias. Zod rejeita a marcação dessas entradas como `noticia`. A mesma seleção
vale para listagem, paginação, filtros, chamadas na home, notícias relacionadas,
detalhes em `/noticias/`, RSS e imagens emitidas no build. Imagens vinculadas
explicitamente a projetos continuam seguindo os dados do próprio projeto.

Na revisão local, o índice leva projetos e edital aos seus destinos adequados.
As páginas de projeto permitem abrir a fonte documental histórica em revisão;
a capa de origem continua disponível nesse ambiente. Os três caminhos
`/noticias/raias-do-amanha/`, `/noticias/festival-das-minas/` e
`/noticias/edital-de-cotacao-eletronica-001-2026/` não geram detalhes de notícia.

O mapa legado mantém as URLs de projeto e destina a URL do edital à ficha
documental. Não há redirects ativos. Os rascunhos e seus arquivos continuam
fora do build, do sitemap e da busca; a revisão editorial segue pendente.

Em 11/11, a primeira página do PDF do Edital 001/2026 foi consultada para
confirmar o vínculo com Festival das Minas e o Termo de Fomento nº 986985/2025.
Por solicitação do responsável, edital e plano de trabalho de 2026 ficam na
área geral `/chamamentos/`, agrupados por projeto, e na seção de chamamentos
do Festival. As fichas mantêm as URLs anteriores, os hashes e as pendências
de publicação. `section` distingue o local de apresentação; `kind` continua
indicando o tipo de documento. A relação jurídica com a parceria foi preservada.

## Evidência da correção

Antes da correção, os testes reproduziram 27 cards em Notícias, inclusão de
projeto/edital no RSS, ausência da classificação no importador e destino do
edital em `/noticias/`. Após a correção, passaram: 28 testes Node, 28 testes de
migração, 13 testes de URLs, check sem diagnósticos, build/verificador, sete
testes de revisão e seis do site estático.

A publicação sintética também passou: projeto e edital marcados como publicados
na cópia isolada não geram notícias, chamadas na home, itens RSS, entradas de
sitemap ou imagens sem uso. Projetos e ficha documental continuam funcionais.
Nenhum teste publica fixtures no site real nem substitui a aprovação institucional.
