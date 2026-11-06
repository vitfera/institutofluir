# Conversão editorial offline do WordPress

Data: 05/11/2026. Fonte: `institutofluir.WordPress.2026-11-05.xml`, preservado
localmente e excluído do Git. Os caminhos abaixo são relativos à raiz do projeto.

Complemento de 06/11/2026: a recuperação separada de capas, galerias e PDFs
está documentada em [RECUPERACAO_MIDIAS.md](RECUPERACAO_MIDIAS.md). A remoção de
imagens descrita abaixo corresponde à primeira conversão textual, não ao
estado atual das notícias completas na prévia local.

## Atualização da classificação — 06/11/2026
Os 27 posts publicados recuperados pelo conversor não são todos notícias:
24 são matérias, dois são Projetos e um é Edital. O importador agora preserva
slugs de categoria e registra `editorialType`. A seleção e as evidências estão
em [CLASSIFICACAO_POSTS.md](CLASSIFICACAO_POSTS.md). As contagens da conversão
inicial abaixo descrevem a coleção de origem, antes dessa distinção editorial.

## Resultado

O conversor `scripts/migrate_wordpress.py` gerou 37 rascunhos Markdown:

| Coleção | Quantidade | Seleção de origem |
| --- | ---: | --- |
| `src/content/noticias/` | 27 | Posts com status `publish` no XML |
| `src/content/faq/` | 6 | Perguntas e respostas `avada_faq` publicadas |
| `src/content/paginas/importado-*.md` | 4 | História, Cultura, Nosso Time e Institucional |

Todos têm `draft: true`. A data do frontmatter é a data histórica da exportação,
sem presumir que ela corresponde à criação real de uma página institucional.
`sourceUrl` e `wordpressId` preservam a identificação da origem. A condição
`publish` no WordPress não se transforma em aprovação para o novo site.

Não foram importados formulários, arquivos anexos, usuários, autores,
configurações de plugins ou registros de downloads. A página de Transparência
não foi convertida automaticamente, pois exige organização documental e revisão
próprias. Os textos de Raias do Amanhã e Festival das Minas que eram posts
permanecem na coleção de notícias, em rascunho, para revisão da classificação.

O post `edital-de-cotacao-eletronica-001-2026` contém somente um componente
antigo de download: seu corpo convertido fica vazio e a descrição usa o título.
O documento correspondente deve ser tratado pela ficha de documento revisada.
Nenhum texto substituto ou conteúdo do edital foi inventado.

## Tratamento aplicado

- Retirada dos shortcodes Avada/Fusion, preservando o texto editorial existente.
- Conversão de parágrafos, subtítulos, listas, negrito, ênfase e links seguros.
- Remoção de scripts, estilos, formulários, imagens, iframes e HTML executável.
- Retirada dos destinos de links de anexos, downloads e arquivos ainda não
  revisados, incluindo compartilhamentos Google Drive/Docs, Dropbox, OneDrive
  e SharePoint; os rótulos textuais podem permanecer para a revisão editorial.
- Bloqueio de protocolos inseguros, URLs com credenciais e queries de segredos
  reconhecidas. Links de telefone/WhatsApp antigos são normalizados para o
  contato institucional confirmado, sem reativar os números históricos.
- Redação de CPFs formatados ou identificados pelo rótulo CPF, de e-mails não
  institucionais e de outros telefones; linhas com identificadores sensíveis
  conhecidos são retidas para revisão.
- Rejeição de DTD e declarações de entidades no XML; apenas UTF-8 e até 32 MiB.
- Escrita restrita a `src/content/` dentro do checkout, com validação de slug,
  barreira contra escape por links simbólicos e recusa de sobrescrita.

A redação automática é uma proteção inicial, não uma auditoria de privacidade.
Dados pessoais em texto livre, nomes e contexto sensível precisam de conferência
humana antes de qualquer publicação. Fotos, documentos e autorizações de imagem
não foram avaliados nem incorporados nesta conversão.

## Comandos

Requer Python 3.9 ou superior e somente a biblioteca padrão. Executar na raiz:

```bash
python3 scripts/migrate_wordpress.py --help
python3 scripts/migrate_wordpress.py --input institutofluir.WordPress.2026-11-05.xml --dry-run
python3 -m unittest discover -s tests/migration -v
```

A gravação exige indicar o XML explicitamente e recusa arquivos já existentes:

```bash
python3 scripts/migrate_wordpress.py --input institutofluir.WordPress.2026-11-05.xml
```

Como os 37 rascunhos já foram gerados, uma segunda gravação no mesmo destino
será interrompida. O conversor não fornece opção de sobrescrita nem remove
arquivos para contornar essa proteção. Edições e reconversões precisam preservar
as alterações editoriais sob revisão no Git.

## Verificações executadas

Os testes foram escritos antes do conversor e a execução inicial mostrou as
falhas esperadas pela ausência da implementação. Novos casos de CPF sem
pontuação, query `access_token` e post vazio também falharam antes das correções.

A última execução de `python3 -m unittest discover -s tests/migration -v` concluiu
16 testes, sem falhas. Cobertura: seleção editorial, rascunhos e proveniência,
remoção de componentes inseguros, limpeza de shortcodes, links de arquivos,
contatos, identificadores, documentos compartilhados na nuvem, DTD, frontmatter
de post vazio, escape de HTML, caminhos,
links simbólicos, sobrescrita e ajuda da CLI.

O dry-run retornou `faq: 6`, `paginas: 4`, `noticias: 27`. A gravação real retornou
as mesmas contagens. Uma conferência dos 37 arquivos gerados confirmou:
`draft: true` em todos, ausência de HTML bruto, shortcodes Avada/Fusion,
CPFs formatados, metadados sensíveis de plugins e links ativos de anexos.

Na revisão, foram identificados links de documentos do Google Drive nos
rascunhos de Raias do Amanhã e Festival das Minas. O teste de compartilhamentos
falhou antes da correção; o conversor passou a remover os destinos desses links.
Somente esses dois arquivos gerados foram atualizados, após conferir SHA-256
para garantir que não haviam recebido edição concorrente. Os 37 rascunhos foram
reconferidos: não contêm URLs dos serviços de compartilhamento bloqueados e
`sourceUrl` continua apontando à postagem de origem. A CLI permanece sem opção
de sobrescrita.

Build, páginas públicas e índice Pagefind serão verificados na integração das
etapas; esta tarefa não executou publicação, push ou alteração do WordPress.
