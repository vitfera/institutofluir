# Mapa de URLs e preparação dos redirecionamentos

Conferência local de 06/11/2026. Nenhuma regra foi instalada no Apache,
WordPress, cPanel, `public/` ou `dist/`.

## Inventário consolidado

O arquivo [urls.csv](urls.csv) reúne 160 URLs distintas, a partir de 230
referências às coleções Markdown, às capturas e às mídias selecionadas.
Âncoras de comentários repetidas foram consolidadas na URL da página: o
fragmento não é recebido pelo servidor HTTP. Uma referência malformada da
captura não passou pelo validador e não virou regra; o CSV original permanece
preservado como evidência histórica.

Não foram enumerados uploads privados, arquivos de inscrições ou a pasta
`formidable/`. Os arquivos de mídia vêm exclusivamente do catálogo selecionado.

| Estado da revisão | URLs | Ação |
| --- | ---: | --- |
| Aguardando publicação | 120 | Aprovar conteúdo/arquivo e validar destino no build |
| Aguardando revisão editorial institucional | 4 | Conferir equivalência do texto, além da presença da rota neutra |
| Destino pendente | 22 | Decidir tratamento dos arquivos de data/categoria/autoria |
| Preservar URL | 6 | Manter caminho; normalização de barra não exige regra própria |
| Preservar projeto | 2 | Descartar proposta conflitante de redirecionar para notícia |
| Formulário retido | 2 | Homologar o fluxo de inscrição antes de qualquer mudança |
| Preservar paginação | 1 | Manter `/noticias/page/2/` quando houver notícias publicadas suficientes |
| Fora do escopo local | 3 | Não criar regras para links externos |

Os números refletem o acervo nesta revisão. Execute novamente o inventário
depois do build e das aprovações editoriais para atualizar a presença dos
destinos; o script não consulta o WordPress ao vivo.

## Conflitos resolvidos no mapa

- `/projetos/raias-do-amanha/` permanece sendo página de projeto. A proposta
  antiga de redirecioná-la para `/noticias/raias-do-amanha/` foi rejeitada.
- `/projetos/festival-das-minas/` permanece sendo página de projeto. A proposta
  antiga de redirecioná-la para `/noticias/festival-das-minas/` foi rejeitada.
- `/noticias/page/2/` deixa de apontar indiscriminadamente para a primeira
  página. A implementação possui paginação própria; em produção essa rota
  somente existe quando o volume publicado a exige.

O CSV de referência `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv` não foi
reescrito: ele registra as propostas anteriores. `urls.csv` apresenta a decisão
consolidada e a evidência de cada origem.

## Fluxos e arquivos que exigem decisão

As páginas `/projeto-raias-do-amanha/` e `/festival-das-minas-2026` podem
representar inscrições. Elas ficam retidas, com ou sem barra final; nem uma
linha de aprovação manual autoriza o gerador a substituí-las. É necessário
validar o fluxo e adaptar explicitamente a política antes do corte.

Os 22 destinos ainda pendentes correspondem a 13 arquivos mensais, sete
categorias e dois arquivos de autoria. Filtros por ano não são automaticamente
equivalentes a um arquivo mensal. Categoria e autoria precisam ser conferidas
antes de propor um destino, sem atribuir autoria a usuários técnicos do CMS.

Links de downloads HTML apontam para fichas de documentos. URLs dos PDFs
originais apontam como proposta para arquivos PDF públicos, preservando a
expectativa de abrir um arquivo; nenhuma dessas propostas ativa publicação.
Versões públicas derivadas exigem identificação e aprovação documental.

## Aprovação e geração offline

```bash
python3 scripts/migration-urls.py inventory
python3 scripts/migration-urls.py check
python3 scripts/migration-urls.py generate
python3 -m unittest discover -s tests/url-migration -v
```

`inventory` atualiza o CSV. `check` verifica unicidade e regras aprovadas.
`generate` produz exclusivamente `.cache/migracao/.htaccess`, para revisão
local. Essa saída está ignorada pelo Git. O modelo de configuração para um
docroot estático separado está em `docs/deploy/htaccess.example`.

O registro [redirects-aprovados.csv](redirects-aprovados.csv) contém somente o
cabeçalho: **zero regras aprovadas e zero regras ativadas**. Para uma futura
regra, preencher origem, destino, `aprovado=sim`, responsável e data ISO da
aprovação. A regra deve corresponder ao mapa consolidado e o destino deve
existir no build. O programa não inventa responsável ou data de aprovação.

O gerador rejeita domínio externo, queries, travessia e codificações ambíguas,
caracteres de configuração, origens duplicadas, loops, autorredirecionamento,
links simbólicos, destino inexistente, âncora inexistente e destino ainda em
rascunho. Não escreve em `public/`, não substitui `.htaccess` do WordPress e não
executa deploy. A coluna `status_http` registra presença em arquivo local;
isso não é uma alegação de teste HTTP/301 em hospedagem.

Foram executados nove testes sintéticos, todos aprovados, e os três comandos
reais do inventário/validação/geração. A publicação e o teste dos 301 em staging
continuam posteriores à validação local, conforme orientação do responsável.
