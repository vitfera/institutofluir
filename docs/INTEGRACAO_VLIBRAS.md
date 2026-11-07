# VLibras no site estático

Implementado em 07/11/2026, por solicitação do responsável. O backup WordPress
contém o plugin `wp-content/plugins/vlibras-widget/index.php`, que incluía o
carregador oficial no rodapé. O WordPress permanece intacto.

## Experiência e implementação

- Botão azul **Libras** fixo no canto inferior direito de todas as páginas,
  com ícone local, nome acessível e alvo de pelo menos 48 × 48 px.
- Carregamento do serviço somente ao acionar o botão. A navegação inicial não
  faz requisições ao VLibras nem baixa os avatares, fontes ou player Unity.
- Script oficial `https://vlibras.gov.br/app/vlibras-plugin.js`. A documentação
  atual inicializa o widget automaticamente; não reutilizar a inicialização
  antiga em PHP nem inserir uma segunda cópia do carregador.
- O adaptador utiliza `window.VLibrasWidget.initBtn`, exposto na documentação,
  e mantém o acionador local para evitar duplicação de ícones.
- Erro de carregamento ou timeout apresenta aviso, ajuda e nova tentativa.
  A busca, o menu e o restante da navegação continuam disponíveis.
- Com JavaScript desativado, o atalho leva a `/acessibilidade/#libras`.
- Abertura por teclado, Escape e retorno do foco foram conferidos. Diálogos
  internos do provedor conservam seu tratamento próprio de foco.

Componente: `src/components/AccessibilityControl.astro`. Adaptador:
`src/lib/vlibras.ts`. Inclusão global: `src/layouts/BaseLayout.astro`.
Mensagens e rótulos: `src/content/configuracao/instituto.md`.
Orientações de uso e serviços externos: páginas Markdown de acessibilidade e
privacidade. O controle não integra o índice Pagefind.

## Verificação executada

O teste anterior à implementação reproduziu a ausência do atalho sem
JavaScript. Após a implementação, passaram:

- Check Astro/TypeScript: zero erros, avisos ou sugestões.
- 28 testes Node; build de 23 HTMLs e índice de 21 páginas; verificador do
  build e validação do artefato staging com 65 arquivos.
- Dez testes de navegador, incluindo quatro novos para botão em 320/375/1440
  px, ausência de requisições ao provedor antes do clique, abertura por teclado,
  reutilização, fechamento/foco, erro/nova tentativa e alternativa sem JS.
- Sete testes de revisão local e publicação sintética, preservando notícias,
  documentos, busca, rascunhos e verificações axe selecionadas.

Os quatro testes novos substituem o serviço externo por uma interface de
contrato sintética para tornar falhas e repetição reproduzíveis no CI. Eles não
comprovam o funcionamento interno do provedor.

Separadamente, o serviço real foi aberto em localhost: interface oficial,
iframe do player, fechamento e retorno do foco em 320 px; abertura em 375 px;
abertura/reabertura em 1440 px. Uma medição feita durante a transição de resize
foi repetida após estabilização: controles dentro da viewport, sem overflow
global. As capturas e JSON ficam em `.cache/qa/2026-11-07/vlibras/`.
O módulo observado identificava-se como 7.12.2; o serviço oficial pode atualizar.

O teste real não aceitou termos em nome dos visitantes nem submeteu textos
para tradução. Não foi atestada a qualidade linguística das traduções ou a
homologação completa com leitor de tela/dispositivo físico. Fechar/reabrir a
interface durante o carregamento pode cancelar requisições do player; isso
foi observado no ensaio e não foi apresentado como tradução concluída.

## Operação e limites

Os recursos do provedor são carregados pela infraestrutura oficial. Não é uma
versão offline, e os avatares não foram copiados para o repositório. A página de
privacidade informa o uso do serviço ao acioná-lo. Uma CSP futura precisa
considerar os domínios oficiais de scripts, frames e fontes conforme o manual,
sem instalar regras automaticamente na hospedagem.

A presença do botão oferece tradução automática para Libras; a homologação
WCAG, o leitor de tela, o zoom e os dispositivos reais seguem o plano de QA.
Não houve push, deploy ou alteração do WordPress.

Fontes oficiais consultadas: [integração web](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html),
[CSP](https://www.vlibras.gov.br/doc/widget/installation/content-security-policy.html),
[VLibras](https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras) e
[termos/privacidade](https://www.vlibras.gov.br/privacy.html).
