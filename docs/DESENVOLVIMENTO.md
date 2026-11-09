# Desenvolvimento local

O projeto usa Astro estático, Tailwind e coleções Markdown. Não executa PHP,
banco de dados ou servidor Node em produção. O artefato de publicação é dist/.

## Comandos

- `npm ci`: instalação reproduzível a partir do lockfile.
- `npm run dev`: desenvolvimento em http://127.0.0.1:4321.
- `npm run check`: análise dos componentes Astro e TypeScript.
- `npm test`: testes de validação e publicação.
- `npm run build`: geração estática seguida do índice Pagefind.
- `npm run build:search`: regenera somente a busca a partir do `dist/` existente.
- `npm run preview`: conferência local do artefato dist/.
- `npm run test:review`: testes das notícias com imagens e dos PDFs no modo dev.
- `npm run migrate:assets`: ajuda do importador seletivo de imagens/documentos.

O Astro instalado requer Node 22.23.4 ou superior. O responsável atualizou o
Node local para 26.13.0 via nvm; essa versão está em .node-version. Em um terminal
com nvm carregado, selecione essa versão antes de executar os scripts. O runtime
auxiliar inicialmente usado na fundação foi removido após essa atualização.

Documentação fica em docs/. Conteúdo editorial e configuração ficam em
src/content/, em Markdown com frontmatter validado. AGENTS.md permanece na raiz.
Backup public_html/ e o XML bruto ficam ignorados. Nunca copiá-los integralmente
para public/ nem adicioná-los ao Git.

Uma entrada com draft: true não gera página, sitemap ou busca. Para publicar
documentos ou parcerias, primeiro revisar fontes e cumprir os campos exigidos
pelos schemas. A passagem para draft: false não substitui aprovação institucional.

Os commits são locais e organizados por etapa. Push, CI e deploy serão feitos
em ciclos posteriores; o WordPress atual permanece preservado.

## Docker Compose — porta 3018

Com Docker e Docker Compose disponíveis, na raiz do projeto:

```bash
docker compose up --build -d --wait
```

Abra http://localhost:3018. O serviço `app` executa o Astro em modo de
desenvolvimento, incluindo os conteúdos em revisão. A porta 3018 é publicada
nas interfaces do host para permitir o acesso pela rede; o Astro escuta na
porta 4321 dentro do contêiner.

A imagem usa Node 26.13.0, `npm ci` e um build inicial para gerar a busca
Pagefind. As dependências e os diretórios `.astro/` e `dist/` ficam no contêiner.
Somente `src/`, `public/` e as duas configurações Astro/TypeScript são montados
para leitura; edições feitas no host aparecem na prévia local.

O contexto de build usa uma lista explícita de arquivos permitidos. Backup
WordPress, XML bruto, Git, credenciais e dependências do host ficam de fora.
Os arquivos selecionados em `src/assets/` continuam disponíveis para revisão.
Este Compose atende à validação local; a publicação continua sendo o build
estático no cPanel.

Comandos de operação:

```bash
docker compose ps
docker compose logs -f app
docker compose exec app npm run build
docker compose down
```

O build dentro do contêiner atualiza o índice público da busca após alterações
editoriais. Para mudanças nas dependências ou no Dockerfile, repita o comando
de subida com `--build`. O Compose não altera o WordPress ou o servidor nativo
que já estiver na porta 4321.

Verificado em 09/11/2026: `docker compose config`, build da imagem e subida
com healthcheck saudável. O navegador acessou a porta 3018, exibiu as 24
matérias em revisão, pesquisou Raias do Amanhã, abriu um PDF e encontrou o
botão Libras, sem erros de JavaScript. O contêiner executou Node 26.13.0 com
UID 1000; WordPress, Git e XML bruto estavam ausentes da imagem.

### Falha após o build do Astro

`npm run build` executa Astro e depois `npm run build:search`. O segundo comando
usa o mesmo executável e os mesmos parâmetros do Pagefind, com um runner que
registra plataforma, arquitetura, versão do Node, erro de execução, sinal ou
código de saída. A falha continua interrompendo o build; não há índice parcial
aceito nem busca desativada como alternativa.

O wrapper npm do Pagefind 1.6.0 pode retornar código 1 sem mensagem quando o
executável recebe um sinal ou não consegue iniciar. Essa saída vazia foi
reproduzida com um executável temporário. Em 09/11, o diagnóstico no servidor
mostrou `SIGILL` ao iniciar o Pagefind 1.6.0. O `lscpu` enviado pelo responsável
identifica uma VM KVM/Proxmox com CPU `QEMU Virtual CPU version 2.5+`, sem `avx`
ou `avx2` nas flags. O modelo e os recursos do Xeon físico não foram confirmados.
O aviso sobre a coleção vazia de indicadores também aparece nos builds que
concluem normalmente.

A comparação foi executada em contêiner temporário com QEMU user mode, CPU
`Nehalem`, sem AVX/AVX2, sobre os mesmos 23 HTMLs da aplicação:

| Binário Linux x64 oficial | `--version` | Indexação em português |
| --- | --- | --- |
| Pagefind 1.6.0 | `SIGILL`, sem saída | Não chega a iniciar |
| Pagefind 1.5.2 | Retorno 0 | 21 páginas, 314 palavras, retorno 0 |

O projeto fixa Pagefind **1.5.2**, inclusive os pacotes opcionais de plataforma
no lockfile. Essa versão executou com a CPU limitada; a incompatibilidade foi
reproduzida e a indexação comparada antes da alteração. Manter o teste com CPU
limitada e os testes da interface ao atualizar o Pagefind. Não é preciso mudar
a CPU da VM para aplicar essa correção no projeto. QEMU e suas ferramentas
foram instalados somente na imagem temporária de diagnóstico.

Para repetir a verificação em um ambiente Linux x64 descartável com `qemu-user`
e as dependências instaladas (sem incluir QEMU na imagem da aplicação):

```bash
qemu-x86_64 -cpu Nehalem node_modules/@pagefind/linux-x64/bin/pagefind_extended --version
qemu-x86_64 -cpu Nehalem node_modules/@pagefind/linux-x64/bin/pagefind_extended \
  --site dist --output-path /tmp/fluir-pagefind-cpu-check \
  --root-selector '[data-pagefind-body]' --force-language pt
```

Levar `package.json` e `package-lock.json` juntos ao servidor e reconstruir:

```bash
docker compose up --build -d --wait
```

Depois de atualizar os arquivos da aplicação no servidor, capture a etapa:

```bash
docker compose --progress plain build app > /tmp/fluir-build.log 2>&1
tail -n 150 /tmp/fluir-build.log
```

Enviar a saída que começa com `[Pagefind` e qualquer erro subsequente. O runner
reutiliza o resolvedor da versão fixada do Pagefind, inclusive seus caminhos de
binário por variável de ambiente; conferir essa integração ao atualizar o pacote.

Validação da correção em 09/11, com Pagefind 1.5.2: análise Astro/TypeScript sem
diagnósticos, 31 testes Node, dez testes de navegador e publicação sintética
com busca concluídos. Os builds macOS e Linux geraram 23 páginas e indexaram 21;
o verificador do artefato passou e o serviço Docker subiu saudável na porta 3018.
Os arquivos de runtime e Component UI da busca responderam HTTP 200. A revisão
estática não encontrou problemas acionáveis. Em 09/11, o responsável confirmou
que a execução no servidor funcionou após a correção. A confirmação veio pelo
chat; não houve inspeção remota pelo agente.

Para aplicar a mesma preparação em outro repositório, use o
[prompt reutilizável](PROMPT_DOCKER_OUTRO_PROJETO.md), ajustando domínio e porta.

Referências oficiais das versões comparadas: [Pagefind 1.6.0](https://github.com/Pagefind/pagefind/releases/tag/v1.6.0)
e [Pagefind 1.5.2](https://github.com/Pagefind/pagefind/releases/tag/v1.5.2).
A conclusão de compatibilidade vem da reprodução local, não de uma declaração
dos requisitos de CPU nas notas de versão.

Referências: [serviços e portas do Compose](https://docs.docker.com/reference/compose-file/services/)
e [contexto de build e dockerignore](https://docs.docker.com/build/concepts/context/).

### Domínio de homologação e Cloudflare Tunnel

Destino informado pelo responsável: `http://192.168.3.85:3018`.
No hostname publicado do Cloudflare Tunnel, configurar:

| Campo | Valor |
| --- | --- |
| Hostname | `institutofluir.victor.ferreira.nom.br` |
| Tipo de serviço | HTTP |
| URL de origem | `192.168.3.85:3018` |
| Endereço de acesso | `https://institutofluir.victor.ferreira.nom.br/` |

O certificado público é atendido pelo Cloudflare. O conector do túnel precisa
alcançar o IP `192.168.3.85` na porta TCP 3018, onde este Compose serve HTTP.
Não apontar o serviço local para HTTPS, pois o contêiner não tem listener TLS.
Em um túnel, o protocolo local é determinado pela URL de serviço, conforme a
[documentação do Cloudflare](https://developers.cloudflare.com/tunnel/troubleshooting/https-origins/).

`server.allowedHosts` libera exatamente esse domínio, além dos hosts locais
que o Astro permite por padrão. Não foi habilitada a aceitação de qualquer
hostname. O cliente de desenvolvimento usa WebSocket no mesmo domínio;
o túnel deve preservar esse tráfego.

A prévia inclui rascunhos: manter o hostname de homologação restrito com
Cloudflare Access, conforme a proteção de staging prevista no projeto.
`noindex` não substitui o controle de acesso. O domínio institucional,
canonical e sitemap continuam apontando para `institutofluir.org.br`, e a
prévia continua sem indexação. A publicação final no cPanel não foi alterada.

Após levar os arquivos ao servidor, executar novamente:

```bash
docker compose up --build -d --wait
```

A preparação local não cria o hostname, não altera o túnel/DNS e não confirma
o acesso remoto ao IP informado; essas ações dependem do servidor e do painel
Cloudflare do responsável.

Verificação local de 09/11: o hostname informado retornava 403 antes do ajuste
e retornou 200 depois. Requisições com `Host: 192.168.3.85:3018` e localhost
também retornaram 200; um hostname não autorizado permaneceu em 403. Isso
valida a aceitação do cabeçalho no contêiner local, não o servidor remoto.
O check Astro/TypeScript passou sem diagnósticos, a imagem foi reconstruída e
o serviço ficou saudável. A prévia preservou `noindex` e a URL institucional.

## Revisão local dos rascunhos

Com npm run dev, notícias e documentos recuperados aparecem também em
http://127.0.0.1:4321/noticias/ e http://127.0.0.1:4321/transparencia/.
O aviso de prévia local e os selos de revisão identificam esse ambiente.
Capas, galerias, fichas e os 29 PDFs podem ser conferidos nessas páginas.
http://127.0.0.1:4321/revisao/ lista os rascunhos editoriais, documentais e
cadastros de parceria/apoio em revisão.
Essa inclusão de rascunhos existe somente no modo dev: o build não gera suas
rotas, arquivos ou índice. Os PDFs são lidos do acervo versionado em src/assets/,
sem copiar arquivos pendentes para public/.
Não use a aprovação do build como aprovação institucional de um texto.

## Busca e preview do build

A busca Pagefind usa os arquivos gerados em dist/ e deve ser conferida com:

```bash
npm run build
npm run preview
```

Abra http://127.0.0.1:4321. O preview mostra o artefato estático publicado.
O servidor dev mostra também rascunhos para revisão e serve os arquivos
Pagefind do último build, por uma leitura restrita a dist/pagefind/.
Assim a lupa funciona na revisão local sem indexar rascunhos. Depois de uma
instalação nova, execute npm run build uma vez para gerar esse índice.

Verificações adicionais: npm run verify:build confere o artefato local;
npm run test:migration executa testes Python; npm run test:browser executa
Playwright no Chrome instalado; npm run test:publication usa um projeto
temporário com dados sintéticos para testar documento/parceria e busca.

O build local usa noindex/nofollow e robots com Disallow: /. PUBLIC_SITE_ENV
controla esse comportamento: production é reservado ao build de produção
aprovado. Canonical e sitemap usam o domínio institucional. Isso não autentica
um futuro staging, que também deverá ser protegido conforme a especificação.

O CLI Astro pode detectar agentes e iniciar servidores em background. Os
testes usam --ignore-lock para manter o preview em primeiro plano e encerrá-lo
ao finalizar. Para uso normal, npm run dev e npm run preview seguem o CLI Astro.

## Conclusão local

Notícias têm filtros globais por categoria/ano e paginação com 12 registros,
incluindo navegação sem JavaScript. A home apresenta as três últimas entradas
visíveis no ambiente. O RSS `/rss.xml` inclui somente notícias publicadas e usa
o timestamp GMT recuperado do XML, sem inferir autoria ou horário.

O acervo de 27 posts possui `editorialType` e `categorySlugs`: 24 são matérias,
dois são Projetos e um é Edital. `getNewsForView` e o RSS selecionam apenas
matérias; a home e a paginação usam a mesma seleção. Não usar diretamente toda
a coleção importada como lista de notícias. Ver `migracao/CLASSIFICACAO_POSTS.md`.

Parceiros e indicadores possuem coleções tipadas, fonte e conferência exigidas
na publicação. Não foram criados indicadores reais sem evidência.

Projetos aceitam capa e galeria locais com texto alternativo e dimensões no
frontmatter; ver `modelos/projeto.md`. Na revisão dev, a capa da notícia
relacionada pode auxiliar a conferência visual. Publicação de uma imagem no
projeto exige referência e aprovação próprias. Localidade, datas e situação
somente aparecem quando preenchidas a partir de fonte conferida.

O organograma tem transcrição textual na revisão de governança. FAQ, história,
cultura e equipe mostram fontes recuperadas apenas em dev. A parceria do
Festival das Minas permanece rascunho por divergência documental e campos atuais
não confirmados. Quinze PDFs são cópias para consulta saneadas, sem assinatura
original ou estrutura acessível preservadas; os metadados identificam a versão.

Scripts adicionais: `npm run test:deploy`, `npm run test:urls`,
`npm run test:git-privacy`, `npm run migrate:urls`, `npm run check:urls`,
`npm run qa:local` e `npm run check:git-privacy`.
O QA completo usa preview em 4325 e dev em 4321, com evidências em .cache/qa/.
O transporte cPanel está desabilitado por padrão; ver OPERACAO_CPANEL.md.
O guia de conferência pelo responsável está em VALIDACAO_LOCAL_FINAL.md.

O botão Libras é global e usa o VLibras oficial somente ao ser acionado.
Não é necessário instalar o plugin WordPress ou um pacote npm. Os testes de
`tests/browser/libras.spec.ts` usam um contrato sintético do provedor; o ensaio
do serviço real e seus limites estão em INTEGRACAO_VLIBRAS.md.
