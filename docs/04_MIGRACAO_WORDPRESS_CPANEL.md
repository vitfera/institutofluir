# Migração WordPress → Astro (GitHub + cPanel)

**Condição atual confirmada:** WordPress em cPanel; o site novo será gerado estaticamente via GitHub Actions.  
**Estado do acervo:** foram recebidas **10 capturas FireShot de páginas WordPress** (9 distintas); os **arquivos PDF originais de estatuto, atas, organograma e demonstrativos não foram recebidos**. Ver `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md` e `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv`.

## 1. Fontes de extração — coletar em ordem

1. **WordPress → Ferramentas → Exportar → Todo o conteúdo.** Guardar o arquivo XML WXR num ambiente seguro e fora do repositório público. Contém páginas, posts e determinados metadados, mas **não inclui os arquivos físicos de mídia** e pode omitir dados de plugins/post types que não permitem exportação.
2. **cPanel → Gerenciador de Arquivos**: cópia da pasta `wp-content/uploads/`, incluindo PDFs, imagens, pastas organizadas por ano/mês e mídias dos construtores visuais. Guardar fora do repositório até triagem de privacidade e direitos autorais.
3. **Backup integral** de arquivos e banco MySQL do WordPress, como garantia de recuperação e para levantamento de shortcodes, plugins, tabelas customizadas e campos ACF. Nunca enviar dump MySQL, `wp-config.php`, senhas ou backup integral ao GitHub.
4. **Mapa de navegação:** menus, rodapé, todas as rotas, sitemaps, post types e categorias; extrair também as páginas criadas em Elementor/outros plugins, eventuais formulários e páginas de inscrição.
5. **SEO e integrações:** redirects atuais, Search Console, analytics (com cuidado com privacidade), perfis sociais, domínio e redirecionamentos de e-mail. Na troca, manter DNS de e-mail/MX intacto.

### Páginas e arquivos que merecem atenção especial

- `/projeto-raias-do-amanha/`: analisar uso atual, inscrições/formulários, imagens e textos antes de redirecionar.
- `/festival-das-minas-2026`: conferir se contém inscrições, histórico do evento ou documentos. Evitar que uma página pública relevante se torne 404.
- **Documentos identificados nas capturas**: cinco links `/download/...` e acordeões de demonstrativos 2022–2025 (conteúdo fechado). Recuperar os arquivos originais e catalogar por título, ano, URL, vínculo e aprovação.

## 2. Pipeline de inventário de PDFs

Para **cada PDF** capturado do site:

1. Registrar `nome_arquivo`, `titulo`, `tipo_documento`, `data_documento`, `url_antiga`, `origem`, `projeto_slug`, `parceria_slug`, `ano_referencia`, `paginas`, `estado_publicacao`, `observacoes` em `docs/08_CATALOGO_DOCUMENTOS.csv`.
2. Inspecionar páginas e texto, distinguindo **documento institucional**, **projeto**, **termo/aditivo/plano de trabalho**, **relatório**, **prestação de contas**, **material de divulgação** e outros.
3. Conferir pertinência ao **art. 11 da Lei 13.019/2014** quando relacionado a parceria pública. Um documento isolado não substitui os campos públicos obrigatórios no site.
4. Revisar dados pessoais, assinaturas e informações protegidas. Não republicar CPF, RG, endereços residenciais, dados de crianças, prontuários ou informações sensíveis. Quando necessário, criar versão pública com tarja irreversível e conferência humana.
5. Verificar acessibilidade de cada arquivo (texto pesquisável, estrutura/tags, leitura lógica, idioma, imagens e tabelas). Para PDF não acessível, priorizar saneamento e/ou página HTML equivalente com conteúdo essencial.
6. Gerar ficha `.md` em `src/content/documentos/`, associar a projetos/parcerias e incluir link para arquivo em `public/documentos-publicos/` **somente se aprovado**.
7. Quando adequado, renomear o PDF com slug estável e preservação do original sob controle interno; não destruir a proveniência do documento.

**Importante para a busca:** Pagefind indexa o HTML gerado, não presumir que indexará o texto integral dos PDFs. A ficha HTML deve conter título, resumo, tipo, ano, palavras-chave e vinculações para ser encontrada.

## 3. Matriz de migração de URLs

Utilizar primeiro `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` e `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`, que já contêm **links antigos recuperados e mapeamentos propostos**, e depois consolidar `docs/migracao/urls.csv` com colunas:

```csv
url_antiga,tipo,titulo,novo_slug,url_nova,manter_igual,redirecionamento,status_http,observacoes,revisao
```

- Rotas antigas com histórico de links externos devem permanecer acessíveis ou receber `301` após validação editorial.
- Não redirecionar para página genérica se o conteúdo antigo não for equivalente (principalmente formulários/eventos).
- Definir se `/wp-content/uploads/...` precisa permanecer para referências em documentos e links de terceiros. Planejar redirects de arquivos com cuidado e sem reintroduzir dados privados.
- Gerar sitemap novo e confirmar canonical e metadados. Testar relatórios de 404 após lançamento.

## 4. Plano de corte seguro

1. Preservar backup verificável e documentar rollback.
2. Publicar Astro **em homologação isolada** — o WordPress permanece ativo e inalterado.
3. Conferir equivalência de conteúdo, documentos, URLs, formulários e SEO, com avaliação editorial e institucional.
4. Validar acessibilidade, dispositivos, busca e transparência pública; aprovar cada documento.
5. Escolher janela de corte e preservar e-mail/DNS existentes.
6. No dia do corte: fazer backup final, retirar/desativar WordPress de forma controlada, preparar docroot estático com sentinela, executar primeiro deploy de produção manualmente, validar HTTP/SSL/301.
7. Manter rollback documentado, e monitorar links quebrados e resultados da busca.

### Cuidado com o `.htaccess`

- O WordPress costuma usar regras de reescrita em `.htaccess`. A substituição pode gerar 404 mesmo com os arquivos estáticos corretos.
- Preparar regras de redirect 301 no **novo** `.htaccess` somente depois de confirmar URL de destino. Verificar se o Apache da hospedagem respeita `mod_rewrite`.
- Nunca executar deploy com exclusão total em `public_html` enquanto WordPress estiver ativo.

## 5. O que ainda falta receber

- Exportação XML WXR e/ou inventário administrativo das páginas WordPress.
- Pasta de mídia ou arquivos selecionados com suas URLs originais.
- **Originais dos documentos mencionados nas capturas**: Estatuto Social, Cartão CNPJ, Atas Eletivas 2021/2024, Organograma; demonstrativos 2022–2025 (itens internos desconhecidos); termos e relatórios referidos nos posts de Projetos. **Capturas FireShot não substituem esses originais.**
- Logomarca e guia de identidade (caso existam).
- Confirmação do conjunto de parcerias públicas celebradas e documentos aprovados.

Fontes: https://wordpress.org/documentation/article/tools-export-screen/ ; https://developer.wordpress.org/cli/commands/export/


## 6. Migração assistida com as capturas já recebidas

1. Começar pelo mapeamento **confirmado de URLs** em `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` (72 hyperlinks distintos incluindo âncoras e categorias), priorizando as 29 rotas de `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`.
2. Extrair do WordPress os corpos das **10 notícias visíveis** na primeira página, além da segunda página `/noticias/page/2/`; não confundir o excerto no screenshot com o texto integral.
3. Recuperar as **seis respostas do FAQ** e o conteúdo escondido dos acordeões de transparência.
4. A partir de `wp-content/uploads`, obter o **logo original**, as fotos da equipe e dos projetos, o organograma e a biblioteca de documentos; não reutilizar capturas como imagem editorial final.
5. Corrigir links antigos e garantir apenas o contato **(62) 99644-0254** em interfaces, `tel:`, WhatsApp e dados estruturados. O responsável confirmou o número em 05/11/2026; seguir `docs/14_CONTATO_UNICO.md`.
6. Converter os textos de `sementes_conteudo/` para coleções Astro **somente depois da aprovação editorial e jurídica necessária**.
7. Separar conteúdo de **projeto** (história, objetivos, entregas) de conteúdo de **parceria pública** (instrumento, órgão concedente, transferências, prestação de contas e remuneração de pessoal aplicável).
8. Conferir arquivos `/download/...` e URLs de mídia antes de gerar `.htaccess` e produzir redirecionamentos; testá-los em staging.
