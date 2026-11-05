# Estado do projeto — Instituto Fluir

Atualizado em 05/11/2026.

## Etapa atual

Leitura do kit documental, análise inicial offline da exportação WordPress e
conferência inicial dos arquivos do backup concluídas.
A aplicação Astro ainda não foi criada. Desenvolvimento e validação ocorrerão
primeiro nesta pasta local. Envio ao GitHub e publicação em cPanel são etapas
posteriores; nenhum push ou deploy foi realizado.

Repositório indicado pelo responsável: <https://github.com/vitfera/institutofluir>.
Git inicializado localmente na branch `main`, com `origin` apontando para esse
repositório. A consulta remota com acesso de rede confirmou que o repositório
ainda não contém referências; a primeira tentativa havia falhado por restrição
de rede do ambiente. O acompanhamento da branch está configurado para
`origin/main`, que passará a existir após o primeiro envio. Nenhum commit ou
push foi realizado.

## Arquivos disponíveis

- `AGENTS.md` na raiz; `docs/README_KIT.md`, documentos 01–14 e os quatro
  catálogos CSV em `docs/`.
- `institutofluir.WordPress.2026-11-05.xml`, WXR 1.2, com 6.277.367 bytes.
- `public_html/`, backup fornecido pelo responsável, incluindo mídia e arquivos
  dos downloads do WordPress. A pasta inteira está excluída do Git.
- `docs/migracao/ARQUIVOS_WORDPRESS.md` e
  `docs/migracao/documentos-recuperados.csv`, com a conferência e o catálogo
  dos 27 arquivos associados ao gerenciador de downloads.
- `.gitignore` preparado para excluir o XML bruto, backups, credenciais,
  dependências e artefatos locais do futuro versionamento.

Não estão presentes `sementes_conteudo/`, os PDFs FireShot nem os modelos `.github/workflows/site.yml` e
`scripts/deploy-rsync.sh` mencionados pelo kit.

O XML contém metadados de usuários, formulários e configurações de plugins de
downloads. Sua análise não autoriza publicar esses dados. Mantê-lo fora de
`src/content/`, `public/`, `dist/` e do GitHub.

## Inventário inicial do XML

São 1.097 itens no total. Os principais tipos são:

| Tipo no WordPress | Publicados | Rascunhos | Observação |
| --- | ---: | ---: | --- |
| `page` | 14 | 12 | Inclui páginas institucionais e de inscrição |
| `post` | 27 | 9 | Inclui os posts de Raias do Amanhã e Festival das Minas |
| `avada_faq` | 6 | 0 | As seis respostas originais estão presentes |
| `wpdmpro` | 27 | 0 | Os 27 arquivos correspondentes foram localizados no backup |
| `attachment` | — | — | 921 referências com status `inherit` |

Os demais itens são menus, layouts, elementos e configurações dos plugins.
Entre as referências a anexos há 161 com extensão `.pdf`. A conferência do
backup encontrou 849 das 921 referências a anexos; as 72 sem correspondência
direta são da pasta de formulários. A presença de um arquivo não significa
revisão ou aprovação para publicação.

Status `publish` no WordPress é evidência histórica, não aprovação editorial
automática para o novo site. Não interpretar datas de templates importados como
datas institucionais confirmadas.

## Novas evidências em relação às capturas

- As seis perguntas e respostas do FAQ estão recuperáveis no XML.
- Há 27 posts publicados, ampliando a lista de dez vista na primeira página
  de Notícias. O conteúdo ainda requer revisão e classificação.
- Há 27 registros de downloads, incluindo balanços, DREs, pareceres, atas,
  relatórios e documentos de 2022–2025. Seus arquivos reais foram localizados
  no backup e continuam pendentes de revisão e aprovação para publicação.
- Foram identificadas páginas de inscrição, reserva e renovação de matrícula
  do Raias do Amanhã, além de páginas de JL Futevôlei e Festival das Minas 2026.
  Isso não comprova seu funcionamento atual nem execução dos projetos.

## Consequências para a migração

O construtor identificado é Avada/Fusion. Treze das quatorze páginas publicadas
e dezessete dos vinte e sete posts publicados contêm shortcodes dos plugins
verificados. O conteúdo precisa ser convertido e revisado; copiar esses
shortcodes para Markdown não recria seus componentes.

As cinco páginas de inscrição identificadas usam Formidable. A página Contato
usa Fusion Form. O XML não fornece, por si só, uma integração operacional para
receber inscrições ou mensagens no novo site estático.

Os posts Raias do Amanhã e Festival das Minas contêm referências a documentos
de execução e fomento. Valores, documentos privados, enquadramento e dados de
prestação de contas continuam sujeitos à revisão prevista no kit.

O contato aprovado permanece exclusivamente `(62) 99644-0254`, com
`tel:+5562996440254` e `https://wa.me/5562996440254`, derivados de fonte Markdown
única na implementação. Não reutilizar telefones históricos do XML.

Conforme orientação do responsável, as decisões sobre redirecionamentos ficam
para uma etapa posterior. Nenhuma regra foi criada ou aplicada.

## Próxima etapa local

Criar a fundação Astro estática conforme a arquitetura aprovada, com coleções
Markdown e schemas, navegação responsiva, Projetos, Transparência e busca
Pagefind. Converter o conteúdo de origem de forma seletiva, preservando
rascunhos e a revisão documental antes de qualquer publicação.

## Verificações efetivamente executadas

- Leitura da documentação disponível e conferência das contagens dos CSVs.
- Leitura do XML com parser da biblioteca padrão do Python, sem acesso de rede
  nem execução de conteúdo dos plugins; verificação prévia de ausência de
  declarações DTD e entidades.
- Contagem por tipo/status e conferência das seis respostas do FAQ, dos
  shortcodes e dos componentes de formulário nas páginas identificadas.
- Conferência do ambiente: Node.js `v22.17.0` e npm `10.9.2` disponíveis.
- Consulta remota ao GitHub com sucesso após liberação de acesso de rede:
  repositório sem referências no momento da consulta.
- Inicialização local na branch `main` e configuração de `origin` e do
  acompanhamento de `origin/main`, sem envio de arquivos.
- Organização da documentação e dos catálogos em `docs/`, com atualização das
  referências e preservação de `AGENTS.md` na raiz.
- Cruzamento dos caminhos das 921 referências a anexos do XML com os arquivos
  locais, incluindo conferência das capas vinculadas a páginas/posts publicados.
- Localização dos 27 arquivos de downloads, com verificação de tamanho,
  SHA-256 e cabeçalho PDF; conteúdo, privacidade e acessibilidade não revisados.
- Inspeção visual de uma versão PNG da logomarca original.

Build, testes da aplicação e QA de interface ainda não são aplicáveis: não há
`package.json` nem aplicação implementada. O backup foi fornecido pelo
responsável; não houve importação automática, execução ou alteração do
WordPress, push ou deploy.
