# Recuperação de imagens e documentos

Atualização da validação final: o catálogo agora contém 99 arquivos e
83.601.088 bytes: 70 WebP e 29 PDFs. Após auditoria, 13 PDFs do primeiro lote
foram substituídos por cópias de consulta saneadas e dois instrumentos adicionais
também receberam esse tratamento. Os hashes originais e das cópias constam
dos catálogos. As quantidades abaixo registram a recuperação inicial, anterior
ao saneamento; o estado atual está em ../VALIDACAO_LOCAL_FINAL.md.

Em 06/11/2026 foi completada a cópia seletiva solicitada pelo responsável.
O site local usa seus próprios arquivos versionados. O backup WordPress e o XML
só são necessários para repetir a importação, não para executar o aplicativo.

## Arquivos copiados

| Conteúdo | Destino | Quantidade | Bytes |
| --- | --- | --- | --- |
| WebP principais e miniaturas | `src/assets/noticias/` | 35 + 35 | 9.054.188 |
| PDFs originais | `src/assets/documentos/` | 27 | 34.616.093 |
| Total | Acervo versionado | 97 | 43.670.281 |

As 27 notícias receberam os vínculos existentes no XML: 24 capas e 11 imagens
de galeria. Três notícias não possuíam capa: certificação 18/18-A, edital
001/2026 e a entrada Raias do Amanhã. Não foi atribuída outra imagem.

Foram usados `_thumbnail_id`, anexos dos shortcodes Avada, galerias e imagens
HTML. A imagem original do anexo tem preferência sobre a miniatura WordPress.
A seleção não percorre nem importa arquivos de inscrições.

O sharp aplica orientação, remove metadados e gera WebP principal até
1600 × 1600 px, sem ampliar a origem, e miniatura de até 640 px de largura.
Os 35 textos alternativos foram escritos após inspeção visual, sem identificar
participantes. Isso não representa revisão de direitos de imagem.

Os 27 PDFs mantêm os bytes e hashes do catálogo anterior. As fichas Markdown
registram sourceFile, sourceSha256 e sourceBytes. O shortcode wpdm_package
de ID 6773 na notícia do edital foi conferido contra o registro de download
6773; esse vínculo explícito aponta para sua ficha documental. Não foram
inferidos vínculos financeiros ou de parcerias.

## Catálogos e reexecução

- imagens-recuperadas.csv: origem, destino, tamanho, dimensões, hashes e
  indicação de inspeção do texto alternativo.
- arquivos-versionados.csv: os 97 destinos com tamanho e SHA-256.
- documentos-recuperados.csv: inventário original das 27 referências PDF.

Para repetir a recuperação a partir das fontes locais, usando a versão Node
do projeto:

```bash
python3 scripts/migrate_assets.py --input institutofluir.WordPress.2026-11-05.xml
```

O importador recusa origens fora dos diretórios editoriais, caminhos com
travessia, links simbólicos, hashes divergentes e destinos com bytes diferentes.
Reexecuções preservam textos alternativos editados e seu status de inspeção.
Não sobrescreve textos editoriais nem altera os estados de aprovação.

## Visualização e publicação

Com npm run dev, /noticias/ apresenta as notícias completas e /transparencia/
lista as fichas por ano. Os PDFs abrem por uma rota de revisão restrita ao modo
dev, que verifica tamanho e hash antes de responder. As páginas exibem o aviso
de revisão local e usam noindex/nofollow.

A lupa do modo dev usa o índice público do último build, servido por middleware
exclusivo de desenvolvimento e limitado aos arquivos gerados em dist/pagefind/.
Rascunhos visíveis na revisão não são acrescentados à busca.

As imagens também são servidas por rotas estáticas derivadas das coleções.
O build inclui somente arquivos vinculados a notícias publicadas. Os rascunhos
e seus arquivos não entram em dist/, no sitemap ou no Pagefind. Os documentos
permanecem draft: true, approved: false, com revisões pendentes; seus PDFs não
foram colocados em public/. Para publicação, valem os schemas existentes e a
revisão editorial/documental. A cópia para Git não altera esse estado.

Nenhum arquivo PHP, plugin, banco de dados ou conteúdo de formulários foi
reaproveitado. Não houve push nem deploy.
