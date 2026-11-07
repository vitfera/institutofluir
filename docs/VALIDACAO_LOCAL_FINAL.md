# Validação local final

Estado em 07/11/2026. O responsável definiu staging e hospedagem somente depois
da validação local. Não houve push, publicação, alteração de DNS ou do WordPress.

Este guia acompanha o [plano de implementação local](PLANO_IMPLEMENTACAO_LOCAL.md),
que permanece a referência das cinco etapas aprovadas. O aceite pelo responsável
e as verificações humanas listadas abaixo continuam pendentes.

## O que está disponível para conferir

- http://127.0.0.1:4321/ — home com projetos, notícias e parceiros em revisão.
- Botão **Libras**, fixo no canto inferior direito em todas as páginas: abre
  o VLibras oficial. Sem JavaScript, leva às instruções de acessibilidade.
- /noticias/ — 24 matérias, em duas páginas de 12, com filtros globais por
  categoria/ano e navegação sem JavaScript. Os dois posts de Projetos e o
  Edital estão ligados às respectivas páginas de projeto e ficha documental.
- /faq/ — seis respostas originais disponíveis na revisão local.
- /institucional/historia/, /institucional/cultura/, /institucional/equipe/ e
  /institucional/governanca/ — fontes
  institucionais recuperadas; governança tem transcrição HTML do organograma.
- /transparencia/ — 29 fichas documentais; os arquivos usados pelo aplicativo
  estão em src/assets/, sem depender do backup WordPress.
- /transparencia/parcerias/festival-das-minas-986985-2025/ — cadastro real em
  rascunho, vinculado ao termo/plano recuperados e ao projeto.
- /rss.xml — somente notícias publicadas; fica sem itens enquanto todas as
  notícias estiverem em rascunho. A busca também exclui os rascunhos.

O aviso de revisão local é deliberado. O build usa apenas conteúdo liberado:
23 HTMLs, 21 páginas no Pagefind e nenhum PDF ou imagem de rascunho publicado.

## Verificações executadas

Instalação npm ci conferida em pasta temporária, sem trocar as dependências do
servidor ativo: 299 pacotes instalados a partir do lockfile; auditoria npm sem
vulnerabilidades informadas. Scripts de esbuild/fsevents geram avisos do npm.

Check do Astro/TypeScript sem erros, avisos ou sugestões. Testes de schemas,
publicação, RSS, migração, acesso a arquivos, URLs e deploy offline executados.
O artefato estático passa pelos verificadores de links, contato único, sitemap,
RSS, ausência de rascunhos e preparação para staging.

O QA de navegador passou em 131 verificações, além das suítes Playwright e da
publicação isolada com dados sintéticos. Foram corrigidos favicon ausente,
botão de fechar oculto e hierarquia de subtítulos. A ficha sintética MROSC e a
ficha documental passaram nas regras axe selecionadas e em largura de 375 px.

Após essa rodada, foi corrigida a classificação por categoria: o acervo de
27 posts contém 24 matérias, dois projetos e um edital. A seleção foi repetida
nos sete testes de revisão, seis do site estático e publicação sintética,
incluindo exclusão de projetos/editais do RSS e das rotas de notícia.
Ver [classificação individual](migracao/CLASSIFICACAO_POSTS.md).

A restauração do VLibras acrescentou quatro testes do controle local: dez
testes do site estático passaram, além dos sete de revisão e da publicação
sintética. A interface oficial abriu e fechou em localhost, com retorno de foco;
isso não comprova tradução linguística nem conformidade integral. Detalhes em
[INTEGRACAO_VLIBRAS.md](INTEGRACAO_VLIBRAS.md).

Evidências e limites: [QA_ACESSIBILIDADE.md](QA_ACESSIBILIDADE.md),
[QA_PERFORMANCE.md](QA_PERFORMANCE.md) e [VERIFICACAO_LOCAL.md](VERIFICACAO_LOCAL.md).

## Documentos e informações que ainda exigem decisão institucional

- O termo de fomento 986985/2025 e o plano de trabalho divergem nas datas e no
  local do evento. Obter o ato de alteração/aprovação antes de afirmar execução
  ou consolidar a vigência. R$ 200.000,00 é o global pactuado, sem comprovação de
  liberação efetiva nesta conferência. Contas, equipe e pagamentos continuam em
  conferência; campos desconhecidos não foram convertidos em zero.
- Quinze PDFs têm cópias de consulta com dados pessoais removidos e aviso em
  cada página. A conferência OCR dos 98 fólios derivados não detectou padrões
  CPF; isso não é aprovação de privacidade. Essas cópias não preservam assinatura
  digital nem estrutura acessível do original. Os demais arquivos também
  continuam sujeitos à revisão antes de publicação.
- Conferir autorizações e créditos das imagens, composição/mandatos atuais,
  endereço/horário do FAQ e declarações históricas sobre recursos públicos e
  Portaria 115. Telefone oficial já confirmado é fonte única no Markdown.
- Fazer a avaliação real com VoiceOver/NVDA, zoom nativo 200/400% e dispositivos
  físicos. Foram testados teclado, árvore acessível, fonte 200% e reflow; não
  foram simulados resultados de leitor de tela nem conformidade integral WCAG.

Responsável por esses pontos: responsável institucional, com apoio contábil/
jurídico e validação editorial. Os relatórios identificam entradas e documentos
exatos para revisão: [REVISAO_EDITORIAL.md](REVISAO_EDITORIAL.md),
[auditoria documental](migracao/AUDITORIA_DOCUMENTOS.md) e
[instrumentos recuperados](migracao/INSTRUMENTOS_PENDENTES.md).

## Git e proteção dos originais

Os originais de 13 PDFs chegaram ao commit local de recuperação antes do exame
de conteúdo. O repositório remoto foi consultado sem branches antes do saneamento.
O histórico principal foi preparado em uma cópia separada e aplicado somente
à main local: foram substituídos os 13 blobs exatos identificados no catálogo
restrito. A árvore final, mensagens, autores e datas dos 11 commits existentes
permaneceram iguais. Antes da troca, um backup bundle completo e verificado foi
preservado num diretório privado fora do htdocs e do Git, na Biblioteca local
do usuário. O guard passou na cópia preparada e na main aplicada.
Ver [GIT_SANEAMENTO.md](GIT_SANEAMENTO.md).

O hook .githooks/pre-push impede reintrodução dos originais auditados, inclusive
renomeados ou presentes só em commits antigos. Ele não é detector geral de dados
pessoais. Para um clone novo, ativar com:

```bash
git config --local core.hooksPath .githooks
npm run check:git-privacy
```

scripts/prepare-clean-history.py somente prepara outra base Git e compara a
árvore/metadados; não modifica o repositório de origem. A aplicação local e a
verificação final são registradas em GIT_SANEAMENTO.md. Nunca enviar
backups, bundle privado ou o WordPress ao GitHub.

## Operações posteriores à validação local

GitHub Actions e transporte cPanel estão preparados e testados offline, sem
deploy habilitado. Criar staging separado, autenticação, secrets e ambientes,
validar SSH/rsync e proteção de host, executar CI real e homologar o artefato.
Produção continua manual e depende do corte/ambiente aprovados e backup final
testado, com rollback. Ver [OPERACAO_CPANEL.md](OPERACAO_CPANEL.md).

O mapa contém 161 URLs; os dois projetos conservam suas rotas. Inscrições,
arquivos mensais/categorias/autoria e destinos em rascunho possuem ações
registradas. Não há regras 301 aprovadas/ativadas neste ciclo. O gerador só
produz arquivo de revisão em .cache/migracao/ após aprovação de equivalência e
destino presente no build. Ver [mapa de URLs](migracao/MAPA_URLS.md).
