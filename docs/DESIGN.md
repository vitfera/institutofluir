# Direção visual inicial

Paleta extraída dos pixels opacos mais frequentes do PNG original da marca:
azul #284460, turquesa #00a6a2 e laranja #f6a42b. O turquesa escuro #007c79
é um ajuste de interface para legibilidade; não é apresentado como cor oficial.
Fundos claros, bordas discretas e hierarquia editorial dão suporte ao conteúdo.

Tipografia usa fontes do sistema, sem requisição a terceiros. Logo original
é copiado sem alteração para public/imagens/instituto-fluir.png. O hero usa
formas geométricas decorativas em CSS, sem substituir a logomarca nem inventar
fotografias de projetos. Fotografias de participantes aguardam autorização.

Navegação usa HTML semântico, disclosure nativo no submenu institucional e
menu mobile com aria-expanded, Escape e foco visível. Sem JavaScript o menu
permanece navegável. Busca funcional será integrada na etapa 5.

Os componentes apresentam textos e dados vindos das coleções Markdown;
configuração institucional é a fonte única do telefone e dos textos de interface.
Reflow e acessibilidade completos ainda serão homologados na etapa 6.

## Redesign editorial comunitário

A primeira entrega abrange a home e a base visual do cabeçalho e rodapé.
A versão de testes consultada usava duas fotos sobrepostas no banner,
formas decorativas e grades de cards em várias seções.

Abertura em azul institucional com foto documental do Raias do Amanhã.
Faixa de acessos rápidos, apresentação do Instituto, pares alternados de
foto e texto para os dois destaques, lista dos demais projetos, participação,
notícia principal e lista de matérias, transparência e parceiros. No celular,
cada bloco tem ordem de leitura própria e os atalhos ficam em lista vertical.

O contraste e as ações de teclado seguem os requisitos do briefing. Os
títulos usam Barlow, o texto usa Source Sans 3 e ambas são servidas localmente
com suas licenças. As fotos selecionadas vêm das galerias publicadas nos
projetos. O contato existente recebe o link de apoio institucional.

A navegação para programação, a apresentação das ações no território e o
agrupamento de editais orientaram a organização dos acessos.
[Inhotim](https://www.inhotim.org.br/),
[Fundação Tide Setubal](https://fundacaotidesetubal.org.br/) e
[Instituto Cultural Vale](https://institutoculturalvale.org/editais/).

### Páginas internas

A capa editorial do Festival das Minas usa o laranja junto à fotografia do
projeto. O Raias usa um fundo turquesa claro. O modelo oferece caminho de
navegação e atalhos para os conteúdos disponíveis. A galeria mantém a
ampliação com teclado e toque. O catálogo e as notícias passam a usar
listagens com fotografias nas entradas que têm acervo.

Transparência e Chamamentos mantêm o agrupamento existente. Os filtros
combinam palavras, exercício, tipo e vínculos registrados no acervo.
As ações de HTML, PDF e download remetem às versões já publicadas.
Em Equipe, a prévia de desenvolvimento conserva o marcador de função
nos perfis em preenchimento. O build estático exibe funções cadastradas.

## Identidade derivada da marca — 21/12/2026

Pedido do responsável: aproximar o site das referências do terceiro setor
(Instituto Cultural Vale, Baccarelli, Inhotim, Instituto Ayrton Senna e
Instituto KondZilla) e afastar a aparência de modelo genérico. As
referências orientaram a hierarquia, não foram copiadas: fotografia como
protagonista, um grafismo próprio e títulos com mais presença.

O grafismo vem da própria logomarca, sem alterá-la: a curva turquesa vira o
canto arredondado no alto à direita de fotos, faixas e cartões
(`--flow`), e o ponto laranja marca rótulos, a página atual no menu e as
composições com arco. O fundo bege deu lugar ao branco, com cinza frio
(`--mist`) e turquesa claro (`--fluir-water`) nas seções alternadas.

Títulos usam Barlow Condensed 600/700/800, servida localmente com a mesma
licença OFL da Barlow (`src/assets/fonts/OFL-Barlow-Condensed.txt`); o
texto segue em Source Sans 3. Caixa alta fica restrita à abertura da home,
às capas de projeto e aos rótulos curtos.

O turquesa de texto passou de `#007c79` para `#006b68`: 6,4:1 sobre branco
e 5,6:1 sobre `--fluir-water`, onde o valor anterior ficava abaixo de 4,5:1.
Sobre o laranja, rótulos e foco usam o azul profundo `#15283a` (7,3:1).

Home: painel azul recortado pela curva sobre a foto do Raias do Amanhã,
acessos numerados, o significado do nome transcrito da resposta aprovada
do FAQ, áreas de atuação, destaques de projetos escalonados, faixa de
participação com foto da oficina do Festival (`homeParticipationPhoto`),
notícias, duas portas de transparência e parceiros. Projetos sem fotografia
recebem capa gráfica da marca no catálogo, marcada como decorativa e fora
do índice de busca. Nenhum número, resultado ou frase institucional novo
foi criado; os novos rótulos estão na configuração em Markdown.

Verificação em 21/12/2026: `npm run check`, `npm test` (36),
`npm run test:review` (21), `npm run build`, `npm run test:browser` (20,
com axe e reflow de 320 a 1440 px) e `npm run verify:build` sem falhas;
axe sem violações em 19 páginas a 1440 e 375 px. O aceite visual e os
testes manuais com leitor de tela seguem pendentes.
