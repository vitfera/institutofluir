# Requisitos obrigatórios — responsividade, acessibilidade e busca no menu

**Status:** requisitos de aceite, não melhorias opcionais.  
**Alvo de conformidade:** WCAG 2.2 AA, com testes automáticos e manuais. O uso de uma biblioteca acessível não garante, por si só, conformidade de todo o site.

## A. Design responsivo (mobile-first)

- Implementar layout **mobile-first** com grids fluídos, tipografia e espaços escaláveis (`rem`, `clamp`) e componentes que refluam naturalmente.
- Testar largura de **320 px** (mínimo WCAG para reflow), **360/375/390 px**, **768 px**, **1024 px** e **1440 px**; testar orientação retrato/paisagem e zoom de **200% e 400%**.
- Não permitir rolagem horizontal global ou corte de textos/controles; exceções legítimas a conteúdos bidimensionais, como tabelas, precisam ter tratamento acessível.
- Cabeçalho: desktop com navegação completa; mobile com menu recolhível, botão de busca sempre acessível, logo e atalhos de contato quando couber.
- Imagens com `srcset`/`sizes`, proporção preservada, texto alternativo contextual e carregamento otimizado.
- Tabelas extensas de transparência devem ser **legíveis no celular**: preferir cards de pares rótulo/valor para detalhes; listas em tabela com scroll horizontal dentro de contêiner identificado ou reflow semanticamente seguro.
- Botões e links com área confortável de toque, **preferir 44x44 CSS px** quando aplicável; o mínimo WCAG 2.2 AA para alvos é 24x24 CSS px com exceções previstas na norma.
- Não depender de hover para revelar ação obrigatória; estados de toque e teclado igualmente utilizáveis.

## B. Acessibilidade WCAG 2.2 nível AA

### Navegação

- Incluir link **“Pular para o conteúdo”** como primeiro elemento focável.
- Estrutura com landmarks (`header`, `nav`, `main`, `footer`), `<html lang="pt-BR">`, único `h1` por página e cabeçalhos sem saltos arbitrários.
- Menu desktop/mobile operável por `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` quando aplicável; refletir `aria-expanded`, `aria-controls` e gestão de foco.
- Foco visível forte, nunca ocultado por header fixo/cookie banner (WCAG 2.4.11); retorno do foco ao acionador quando modal/menu é fechado.
- Identificação de página atual com `aria-current="page"` no menu; links com nomes claros, não apenas “saiba mais”.

### Legibilidade e interação

- Contraste mínimo **4,5:1** para texto normal e **3:1** para texto grande, com exceções normativas; indicadores de controles/estados precisam de contraste apropriado.
- Leitura e navegação viáveis com 200% de ampliação e reflow equivalente a 320 CSS px / 400%.
- Respeitar `prefers-reduced-motion`, não usar carrossel automático sem controles claros, não exibir conteúdo piscante ou animações indispensáveis à compreensão.
- Formulários com `label` visível, instruções, mensagens de erro identificáveis por texto, associação programática e confirmação de envio real. Não usar placeholder como único rótulo.
- Informações financeiras: manter moeda, unidades, datas e significados legíveis; não usar cor como única forma de representar situação de projeto/parceria.

### Mídias e documentos

- Fotos com `alt` descritivo quando informativas; imagens decorativas com `alt=""`; créditos e direitos de uso preservados.
- Vídeos com legendas adequadas e, quando necessário, alternativas/transcrição e descrição de informação visual essencial.
- PDFs: catalogação e auditoria de acessibilidade. **O fato de haver um link para PDF não torna seu conteúdo acessível**. Preferir PDFs com texto selecionável e marcações estruturais; disponibilizar conteúdo HTML equivalente quando necessário, sobretudo para documentos essenciais.
- Em conteúdos sobre crianças/adolescentes: publicar somente imagens autorizadas e revisar dados pessoais conforme LGPD.
- Incluir página `/acessibilidade/` com compromisso, recursos presentes, limitações conhecidas e canal de contato para pedidos de formato acessível; não declarar conformidade total antes de testar.
- Manter o botão flutuante **Libras** no desktop e mobile, conforme solicitação
  de 07/11/2026, integrado ao VLibras oficial e operável por teclado. Preservar
  ajuda em falhas e instruções sem JavaScript. A ferramenta não substitui a
  homologação descrita abaixo. Ver `docs/INTEGRACAO_VLIBRAS.md`.

### Testes e aceite

- Automatizar verificações com `axe-core`/Playwright ou outra solução adequada, mas **executar também testes manuais**.
- Conferir teclado integral, zoom/reflow, VoiceOver (macOS/iOS) ou NVDA (Windows), navegadores móveis, busca e menu.
- Realizar auditoria manual de pelo menos: início, institucional, listagem de projetos, detalhe de projeto, transparência, detalhe de parceria, ficha de documento, página 404 e busca.
- Documentar problemas, gravidade, evidências e correções em `docs/QA_ACESSIBILIDADE.md`.

## C. Busca global obrigatória no MENU (desktop e mobile)

**Tecnologia:** `Pagefind`, índice estático gerado **após `astro build`**, sem servidor de busca. Preferir a biblioteca atual de **Component UI** para modal de busca; personalizar estilo para o Instituto Fluir sem quebrar semântica/teclado.

### Experiência

1. Ícone **lupa com nome acessível “Pesquisar no site”** no menu principal. No mobile, lupa **visível mesmo com menu recolhido**, se o layout permitir, ou acesso direto e inequívoco no cabeçalho.
2. Clique/Enter abre modal acessível. Foco vai para campo; `Escape` fecha; após fechar, foco retorna ao botão original. Fundo não deve roubar foco nem leitura enquanto aberto.
3. Campo com rótulo **“O que você procura?”**, estado de carregamento, quantidade de resultados quando viável e mensagem **“Nenhum resultado encontrado”** com sugestões.
4. Buscar em: páginas institucionais, notícias, **projetos**, **parcerias públicas e transparência**, **fichas HTML de documentos/PDFs**. Não incluir rascunhos, staging protegido, conteúdo privado ou páginas com `noindex` que não devam ser descobertas.
5. Resultado deve exibir título e tipo/área (ex.: “Projeto”, “Notícia”, “Transparência”, “Documento”) e trecho/resumo quando disponível; URLs canônicas.
6. Suportar língua portuguesa: `<html lang="pt-BR">` e revisão de termos/sinônimos relevantes. Página de fallback `/busca/` opcional quando ajudar a navegação; a busca com JS pode degradar graciosamente sem impedir navegar pelo restante do site.
7. Opcional: atalho `Ctrl+K` / `⌘K` para abrir busca, sem sequestrar combinações reservadas nem impedir uso de leitores de tela.
8. Não carregar lógica de busca inteira em toda visita desnecessariamente: adiar inicialização conforme recomendação oficial de Pagefind e testar performance.

### Cuidados com documentos PDF

- O Pagefind indexa **as páginas HTML geradas**, portanto cada documento publicado terá **ficha acessível própria em HTML** com título, resumo, tipo, ano, vínculo e link para o PDF, além de dados estruturados pertinentes.
- Se houver exigência de **pesquisa no texto integral de PDFs**, tratar como etapa adicional: extração/revisão do texto e geração de HTML acessível (apenas para documentos autorizados). Não pressupor que o Pagefind pesquisará bytes do PDF automaticamente.

### Critérios de aceite da busca

- [ ] Lupa presente e visível em desktop **e** mobile.
- [ ] Modal abre com mouse, toque e teclado; fecha com Esc/botão e devolve foco corretamente.
- [ ] Busca por nome de projeto retorna projeto publicado, com rota funcionando.
- [ ] Busca por termo de uma parceria MROSC publicada retorna transparência, com link para a ficha.
- [ ] Busca por título de PDF registrado retorna **a ficha HTML** correspondente.
- [ ] Resultado zerado, rede lenta e interface sem JavaScript não tornam o menu inutilizável.
- [ ] Páginas `draft: true`, dados sensíveis e documentos não autorizados não aparecem no índice nem no diretório `dist/`.
- [ ] Navegação dos resultados com teclado e leitor de telas é funcional.

## D. Checklist geral de aceite do front-end

| ID | Teste | Obrigatório |
| --- | --- | --- |
| UX-01 | Sem overflow horizontal em 320/375/768 px | Sim |
| UX-02 | Menu acessível em mobile e desktop, com foco visível | Sim |
| UX-03 | Lupa no menu em todas as larguras | Sim |
| UX-04 | Busca Pagefind após build, resultados pertinentes | Sim |
| UX-05 | Fichas de documentos aparecem pela busca | Sim |
| UX-06 | Sem indexação de rascunhos/documentos privados | Sim |
| A11Y-01 | Auditoria WCAG 2.2 AA: teclado, contraste, zoom, leitor de tela | Sim |
| A11Y-02 | `alt`, headings e landmarks nos templates | Sim |
| A11Y-03 | Conteúdo essencial de PDFs com alternativa acessível, quando necessário | Sim |
| MROSC-01 | Dados públicos do art. 11 completos conforme aplicabilidade e documentação | Sim |
| MIG-01 | Staging não sobrescreve WordPress e redirects testados | Sim |

Fontes técnicas: https://www.w3.org/TR/wcag/ ; https://pagefind.app/docs/search-ui/ ; https://pagefind.app/docs/components/modal/ ; https://pagefind.app/docs/multilingual/
