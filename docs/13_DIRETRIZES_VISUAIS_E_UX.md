# Diretrizes de experiência e linguagem visual — redesenho do Instituto Fluir

**Fundamento:** capturas da versão WordPress enviadas em 05/11/2026. Estas são orientações de projeto, **não** um teste da interface existente.

## 1. O que preservar da identidade

- Logomarca do Instituto Fluir, recuperando **arquivo original vetorial** ou PNG transparente do WordPress. **Não usar recorte de screenshot como logo final.**
- Referências cromáticas aparentes nas capturas: azul-marinho profundo, verde-azulado/turquesa, amarelo/laranja como acento e fundos claros. **Extrair tokens oficiais dos assets originais**, em vez de supor valores hexadecimais pela rasterização.
- Imagens autênticas das ações e projetos, com autorização de publicação, créditos, recorte adequado, alternativas textuais e versões WebP/AVIF.
- Linguagem institucional objetiva e valorização do impacto social demonstrável, evitando dados genéricos como 'milhares de pessoas' sem fonte.

## 2. O que redesenhar

- **Página inicial:** hero editorial amplo, mensagem central de impacto, chamadas para 'Conheça os projetos' e 'Transparência', destaques de projetos por área, resultados comprovados com fonte/período, notícias recentes, parceiros e CTA de contato.
- **Menu:** Início / O Instituto (História, Cultura, Equipe, Governança) / **Projetos** / Notícias / **Transparência** / Contato + **lupa de busca** persistente. FAQ pode ficar no submenu e no rodapé; manter `/faq/`.
- **Projetos:** lista visual com filtros acessíveis e páginas ricas em conteúdo (capa, contexto, objetivos, atividades, fotos autorizadas, resultados, indicadores com data/fonte, financiamento e documentos). Evitar cards excessivamente densos.
- **Transparência:** visão geral com duas portas claras: Institucional (atas, estatuto, relatórios/demonstrativos) e Parcerias Públicas MROSC (instrumentos e situação financeira/de contas). Acesso rápido a documento e versão HTML acessível.
- **Equipe:** retratos padronizados com crop responsivo, nome/cargo e biografia em bloco legível; nunca usar fotografia sem confirmação de licença/autorização.
- **Organograma:** alternativa HTML textual e visual acessível, sem depender apenas de imagem; link ao PDF original quando aprovado.
- **Notícias:** grid responsivo de cards, capa com proporção consistente, filtros por categoria e período, paginação, autores/data quando confirmados; sem 'Recent Posts' e widgets automáticos de WordPress.
- **FAQ:** HTML nativo `<details>/<summary>` estilizado e acessível, com seis respostas originais recuperadas.
- **Contato:** contato verificado em local único, canais telefônicos funcionais, horários e endereço, opção segura de envio de mensagens **somente se houver provedor real e política de privacidade**.

## 3. Requisitos de aceitação obrigatórios

- **Responsivo:** navegar e completar tarefas nos viewports 320, 375, 768, 1024 e 1440 px; reflow com zoom alto sem perda de conteúdo, sem overflow horizontal geral.
- **Acessibilidade:** meta WCAG 2.2 AA com verificação automática (`axe-core`/Lighthouse) **e testes manuais** de teclado, foco, diálogo da busca, leitores de tela e zoom. Ícone/widget de acessibilidade **não substitui** arquitetura acessível.
- **Busca:** lupa no topo em desktop e mobile, `aria-label="Pesquisar no site"`, Pagefind após o build, resultados para Projetos, Notícias, conteúdos Institucionais, Parcerias e fichas HTML de documentos; não indexar rascunhos.
- **Performance:** HTML estático, fontes otimizadas, lazy loading abaixo da dobra, dimensões de imagem explícitas, Core Web Vitals auditados.
- **SEO e migração:** preservar metadados e configurar redirects 301 das rotas antigas **apenas após auditoria de conteúdo**.
- **Sem surpresas no deploy:** cPanel só recebe o conteúdo gerado por Astro (`dist/`) em pasta de homologação isolada até o corte validado. Nunca apagar WordPress automaticamente.

## 4. Limitações do acervo capturado

As capturas são desktop e comprimidas em PDFs de uma página. A estrutura de código HTML, o comportamento de menu/formulários, os assets originais, as respostas fechadas do FAQ, os demonstrativos e as notícias completas **ainda dependem de exportação WordPress/cPanel**.

## 5. Formas e movimento — 12–13/11/2026

Pedido do responsável: complementar a linguagem fotográfica com arcos, faixas
curvas, pontos e degradês da paleta existente. Prévia preparada em 12/11, com
registro em commits por etapa autorizado em 13/11. O aceite visual final segue
pendente.
As camadas ficam atrás do conteúdo, recortadas por seção, sem receber cliques.
Cards recebem contorno, sombra e inclinação limitada a dois graus por eixo.
O menu usa sublinhado e deslocamentos curtos; redes sociais usam alvos de 48 px.

Parallax e inclinação funcionam apenas com mouse, hover, largura a partir de
768 px e preferência de movimento normal. Com toque ou movimento reduzido,
as formas e os cards ficam estáveis. Não há animação contínua em repouso.
A barra de progresso permanece funcional em todos esses modos e acompanha
mudanças de altura do conteúdo. Preservar a leitura, o foco e a ordem móvel.

Instagram e LinkedIn foram confirmados pelo responsável e têm fonte única no
Markdown de configuração. Não acrescentar outros perfis por suposição.
