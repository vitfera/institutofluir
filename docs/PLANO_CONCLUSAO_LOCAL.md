# Conclusão e validação local

Escopo de 06/11/2026: concluir os itens técnicos do plano geral antes da
validação local final. O responsável confirmou que staging e hospedagem serão
configurados somente depois. Manter commits locais por etapa.

## Conteúdo e experiência

- [ ] Conferir a especificação contra rotas, coleções e componentes reais.
- [ ] Completar recursos ausentes: parceiros, notícias na home, RSS,
  paginação e relações editoriais confirmadas pelas fontes.
- [ ] Conferir conteúdo importado, separar afirmações históricas de atuais e
  produzir revisão editorial por entrada, sem inventar aprovação institucional.
- [ ] Inspecionar os 27 PDFs: páginas, texto pesquisável, estrutura, idioma e
  possíveis dados pessoais; registrar apenas o diagnóstico, sem dados sensíveis.
- [ ] Consolidar URLs antigas, conflitos e destinos. Preparar verificador e
  regras condicionadas à publicação equivalente; não ativar redirects de
  formulários ou de conteúdo pendente.

## Qualidade e operação

- [ ] QA das jornadas, teclado, foco, redução de movimento, orientação,
  320–1440 px, zoom/reflow, acessibilidade automática, erros e links.
- [ ] Corrigir falhas encontradas e repetir as verificações afetadas.
- [ ] Verificar performance, recursos externos e orçamento de assets.
- [ ] Preparar GitHub Actions com instalação reproduzível, checks, testes,
  build, Pagefind e artefato estático; deploy desabilitado por padrão.
- [ ] Preparar deploy SSH/rsync com sentinela, validação de caminho/host,
  proteção contra WordPress e sem exclusão remota; testar offline.
- [ ] Documentar staging, proteção de acesso, corte, backup final e rollback
  como operações posteriores à validação local.
- [ ] Executar suíte final, atualizar relatório e manter o projeto local ativo.

## Critérios de conclusão

O trabalho técnico local deve estar implementado, testado e versionado. Cada
item dependente de pessoa, documento ou ambiente externo deve ter responsável,
evidência disponível e ação concreta registrada. Não declarar leitor de tela
real, dispositivos físicos, aprovação contábil/jurídica ou homologação WCAG
sem execução/evidência. Esses critérios não são substituídos pelo build.

Arquivos e conteúdo pendentes continuam disponíveis para revisão local e
excluídos do build. Não publicar staging/produção nem substituir o WordPress
neste ciclo. Redirecionamentos de produção dependem de validação dos destinos.
