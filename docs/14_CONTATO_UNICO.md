# Contato único oficial — Instituto Fluir

**Confirmação dada pelo responsável em 05/11/2026.**

## Dado oficial

- Número público de telefone e WhatsApp: **(62) 99644-0254**.
- E.164: **+5562996440254**.
- Link de ligação: `tel:+5562996440254`.
- Link do WhatsApp: `https://wa.me/5562996440254`.

## Requisito obrigatório para o Codex

1. Usar esse número **em todos os lugares** do novo site: menu/cabeçalho, rodapé, contato, CTA, cards de projetos quando exibirem telefone institucional, acessibilidade, `aria-label`, JSON-LD Schema.org, OG/SEO quando aplicável e quaisquer links de telefone/WhatsApp.
2. Criar **um arquivo Markdown** de configuração institucional, por exemplo `src/content/configuracao/instituto.md`, com `telefoneE164: "+5562996440254"` no frontmatter. Não manter várias cópias hardcoded do mesmo número em componentes.
3. Derivar o formato para exibição e os dois links a partir do mesmo valor validado. Ex.: `telefoneE164.replace(/\D/g, "")` para montar a URL WhatsApp; usar o valor E.164 diretamente em `tel:`. O formato visível deve ser `(62) 99644-0254`.
4. Revisar toda a migração e **descartar dos componentes qualquer outro número** encontrado nos `href` históricos do WordPress. O CSV `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` contém URLs históricas para auditoria, e **não é um arquivo de dados publicáveis**.
5. Testar no build que os componentes públicos não contêm qualquer outro `tel:`/`wa.me/`, que número e links são consistentes e que não existem telefones divergentes no HTML final.
6. Não copiar links antigos acriticamente das capturas e jamais publicar CSV de auditoria bruto dentro de `public/` ou `dist/`.

## Exemplo de frontmatter Markdown

```yaml
---
title: "Instituto Fluir"
telefoneE164: "+5562996440254"
email: "contato@institutofluir.org.br"
---
```

O texto do número é um dado institucional **validado pelo responsável**, não uma informação inferida das imagens. Não é necessário reconfirmá-lo para implementar.

## Atualização de 11/11/2026

O responsável esclareceu que o número atende **somente por WhatsApp** e confirmou
`contato@institutofluir.org.br` para o rodapé. Número e e-mail ficam na configuração
Markdown institucional. Os links de atendimento no rodapé e na página Contato
usam WhatsApp e `mailto:`; a indicação de ligação telefônica foi retirada.
O formato E.164 e a derivação do endereço WhatsApp continuam iguais aos já aprovados.
