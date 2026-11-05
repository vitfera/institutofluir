# Instituto Fluir — Inventário e diagnóstico preliminar

**Base do levantamento:** fontes externas em 04/11/2026; **capturas reais do WordPress adicionadas em 05/11/2026**  
**Domínio informado:** https://institutofluir.org.br/  
**Escopo:** levantamento de conteúdo recuperável publicamente e instruções para completar a migração do site atual.  
**Status:** **INVENTÁRIO EXPANDIDO POR 10 CAPTURAS, AINDA SEM EXPORT COMPLETO DO WORDPRESS.**

## 0. Infraestrutura atual — confirmada pelo responsável

- **CMS:** WordPress.
- **Hospedagem:** cPanel, com domínio `institutofluir.org.br`.
- **Destino desejado:** site estático Astro, conteúdos em Markdown/MDX, build pelo GitHub Actions e publicação do diretório `dist/` no cPanel.
- **Status do inventário:** 9 páginas distintas analisadas visualmente a partir de 10 capturas; dezenas de URLs recuperadas dos links PDF. A auditoria **não** substitui acesso ao banco, à pasta de mídia, a respostas de acordeão nem à lista completa de páginas.
- **Regra de segurança:** o deploy do site novo deve começar em diretório/subdomínio de homologação isolado do WordPress atual. Nunca usar `rsync --delete`, FTP mirror ou qualquer sincronização destrutiva contra a pasta do WordPress em produção.

## 1. Limitação técnica da auditoria

Ao consultar o domínio principal (HTTP/HTTPS, com e sem `www`), o acesso automatizado retornou erro de gateway/indisponibilidade. A tentativa de acessar URLs internas, `robots.txt` e sitemap também falhou. O acesso automatizado continuou sem permitir recuperar o HTML. **Entretanto, capturas FireShot fornecidas pelo responsável permitiram identificar menu, nove páginas distintas, títulos, projetos, documentos e links codificados.** A captura não equivale a uma exportação integral do WordPress, principalmente para acordeões, formulários, anexos reais, imagens originais, segunda página de notícias e URLs não navegadas.

**Regra de migração:** nenhuma página, documento ou mídia do site anterior deve ser removido antes de inventariar/exportar o material diretamente da hospedagem/CMS e aprovar a matriz de destino/redirecionamento.

## 2. Identificação institucional — fatos públicos

| Campo | Evidência | Status para publicação |
| --- | --- | --- |
| Nome | Instituto Fluir | Confirmado por fontes públicas |
| CNPJ | 45.574.799/0001-68 | Confirmado pela Lei GO nº 24.115/2026 |
| Fundação | 16 de fevereiro de 2022 | LinkedIn institucional e proposta pública de 2025; conferir estatuto vigente |
| Município sede | Goiânia/GO | Lei estadual de 2026 |
| Natureza | Organização da sociedade civil/entidade sem fins lucrativos | Fontes públicas; validar estatuto e natureza jurídica vigente |
| Áreas | Cultura, esporte, sustentabilidade, turismo, capacitação, desenvolvimento comunitário, tecnologia cultural | LinkedIn/proposta pública |
| Lema | 'Fluir, incluir, evoluir e instituir' | LinkedIn institucional; conferir estratégia de marca |
| Título público estadual | Utilidade pública estadual — Lei nº 24.115, de 09/03/2026 | Confirmado; *não confundir* com qualificação OSCIP/OS |
| Presidência em 2025/2026 | Gabrielle Ramos de Carvalho | Documentos de 2025 e imprensa de 2026; validar ata/mandato vigentes |
| Endereço | Documento de 2025 cita Alameda Couto Magalhães, Setor Pedro Ludovico, Goiânia | Dado histórico: pedir confirmação antes da publicação |
| E-mail institucional | `presidencia@institutofluir.org.br` em documento de 2025 | Confirmar funcionamento e se deve ser público |

### Conteúdo institucional a resgatar
- História, missão, visão, valores, objetivos e áreas de atuação.
- Estatuto vigente, alterações, ata de eleição vigente e mandato da diretoria/conselho.
- Logotipo oficial, versões, identidade visual, fotografia institucional, créditos e direitos de uso.
- Políticas organizacionais e documentos de utilidade pública/certificações, conferindo validade.
- Contatos oficiais, horários, canais sociais e endereços (NÃO copiar automaticamente dados históricos).

## 3. Endereços do site antigo identificados externamente

| URL conhecida | Evidência | Ação da migração |
| --- | --- | --- |
| `https://institutofluir.org.br/` | Endereço institucional informado pelo gestor e no LinkedIn | Preservar domínio; substituir homepage somente após homologação |
| `https://institutofluir.org.br/projeto-raias-do-amanha/` | Link publicado por STG News em julho/2026 | Preservar rota ou mapear redirect 301 a `/projetos/raias-do-amanha` |
| `https://institutofluir.org.br/festival-das-minas-2026` | Link de inscrição citado por imprensa em agosto/2026 | Preservar rota ou mapear redirect 301 ao conteúdo apropriado; identificar se é landing/formulário |

**Atenção:** são URLs REFERENCIADAS PUBLICAMENTE, não páginas cujo HTML foi inspecionado. Buscar links adicionais via Search Console, backups, XML exportado e analytics.

## 4. Projetos, ações e parcerias — matriz de evidências

| Registro | Comprovação externa | Situação e cautelas |
| --- | --- | --- |
| **Raias do Amanhã** | Programa de natação social realizado pelo Fluir/Fluir Experiências; atividade na ASSESGO (Goiânia). LinkedIn relata 42 crianças atendidas em 2025 e meta de 300 para 2026; STG News informou inscrições e atendimento de 300 crianças planejado para 2026. | Projeto a integrar na vitrine; validar público etário (LinkedIn menciona 5–10 anos; matéria de julho/2026 menciona 6–12), resultados realizados, parceiros e documentos, sem transformar metas em resultados obtidos. |
| **Festival das Minas 2026** | Divulgação pública com página própria para feira/inscrições; evento veiculado para 07–09/08/2026; instrumento federal de Termo de Fomento código **986985**, processo **01400034767202559**, valor total **R$ 200.000,00**, assinatura **24/12/2025**, vigência prevista **24/12/2025–24/12/2026**, concedente MinC. | Projeto + parceria pública. O extrato federal originalmente descreve evento para 07–08/03/2026, enquanto anúncios posteriores trazem agosto: conferir aditivos, reprogramações e plano de trabalho atualizado. **Valor previsto de transferência não prova valor efetivamente liberado.** |
| **Rede Mapas / cooperação Instituto Mutirão** | Memorando de Entendimento de 12/09/2025, divulgado pela Rede Mapas em 13/09/2025; ação de cooperação em tecnologias culturais, serviços e políticas de fomento. | Conteúdo de projetos/atuação tecnológica e notícias; não pressupor parceria MROSC com ente público. Dados de 40+ municípios, 70+ editais e 20 mil inscrições publicados pela Rede precisam de atualização se forem exibidos como resultados atuais. |
| **Laço Azul / Laço é Azul** | Portaria SEFIC/MinC nº 420 de 08/07/2026 relaciona PRONAC **264764**, valor **aprovado para captação** de **R$ 365.978,25**; notícia de 2026 cita gestão cultural do Instituto Fluir para a 2ª edição de 'Laço é Azul'. | Verificar se as referências designam o mesmo projeto e quais foram a fonte de recursos e as entregas. **Autorização para captação NÃO equivale a captação ou execução comprovada.** Não vincular financiamentos sem documentos. |
| **Mais Araguaia 2025** | Proposta apresentada pelo Instituto ao Chamamento 01/2025 da Secretaria da Retomada/GO; página do certame apresenta aviso de revogação. | **Registro histórico de proposta, não comprovação de execução pelo Instituto.** Não cadastrar como projeto realizado nem como parceria celebrada sem outra evidência. |

## 5. Conteúdos e objetos a verificar *dentro da hospedagem/CMS*

Esses itens são uma checklist de EXTRAÇÃO, e não uma afirmação de que todos existam no site atual:

| Categoria | O que extrair/verificar | Destino sugerido |
| --- | --- | --- |
| Rotas | Todos os slugs, URLs, status HTTP, links internos/externos, títulos, metadescrições, canonical | Mapa de rotas e redirecionamentos |
| Páginas institucionais | Quem somos, missão, equipe, governança, contato, áreas de atuação | Institucional / Atuação |
| Projetos e landing pages | Títulos, textos, objetivos, galerias, cards, resultados, formulários e anexos | Projetos / páginas de campanha |
| Notícias | Postagens, categorias, autores, data de publicação, mídias | Notícias |
| Documentos | PDFs, estatuto, atas, termos, planos de trabalho, relatórios, balancetes, prestações de contas | Transparência / anexos de parcerias |
| Mídias | Logo, imagens, vídeos, arquivos anexos, direitos autorais, alternativas textuais | Biblioteca de mídia |
| Formulários | Campos, finalidades, destinos, notificações e consentimentos; armazenamento de dados | Contato / inscrições externas |
| SEO | `sitemap`, `robots`, Search Console, analytics, headings, metadados | SEO técnico e redirects |
| Identidade | Paleta, tipografia, iconografia, componentes visuais, variações do logo | Design system |
| Infraestrutura | CMS/versão, banco, plugins, servidor, DNS, certificados, logs, backups, tarefas cron | Plano de implantação |
| Segurança | Usuários, permissões, credenciais, plugins, serviços de email, logs, armazenamento de dados pessoais | Segurança / LGPD |

**Coletar sempre:** `url_antiga`, `tipo`, `titulo`, `data`, `status`, `arquivo_origem`, `destino_novo`, `redirect`, `responsavel_validacao`, `observacoes`.

## 6. Pendências de validação antes da publicação

1. Recuperar o backup integral do site atual: banco, uploads, código/configuração (sem repassar senhas para documentos públicos).
2. Exportar todos os conteúdos do CMS (se WordPress, considerar export XML + banco + pasta uploads); identificar plugins e formulários.
3. Confirmar versão vigente do estatuto, ata, diretoria e canais de contato.
4. Confirmar rol de **todas** as parcerias públicas celebradas (municipal, estadual, federal), incluindo contratos/aditivos/plano de trabalho e obrigações de publicidade locais e federais.
5. Para o Festival das Minas: conferir alteração de datas e o efetivo cronograma de desembolso/estado da prestação de contas.
6. Para Raias: distinguir metas e beneficiários já atendidos; confirmar idade do público e autorizações de imagem dos participantes menores.
7. Revisar a documentação com dados pessoais; **não importar PDFs com CPF, RG, endereço residencial ou documentos pessoais sem checagem e eventual tarja/versão pública**.
8. Preservar URLs usadas pela imprensa e escolher tratamento apropriado de formulários fechados (página histórica/encerramento e não erro 404).
9. Validar certificados/declarações com prazo de validade e destacar como vigentes apenas os que estiverem atuais.

## 7. Fontes verificáveis

- Site informado: https://institutofluir.org.br/
- LinkedIn institucional: https://www.linkedin.com/company/instituto-fluir
- Lei de utilidade pública GO nº 24.115/2026: https://legisla.casacivil.go.gov.br/api/v2/pesquisa/legislacoes/113500/pdf
- Programa Raias do Amanhã — STG News: https://stgnews.com.br/programa-raias-do-amanha-abre-matriculas-para-aulas-gratuitas-de-natacao/
- Festival das Minas — imprensa: https://expresso360.com.br/festival-das-minas-abre-inscricoes-para-feira-palestras-e-oficinas/
- Termo de Fomento Festival das Minas — extrato do DOU reproduzido: https://diaoficial.com/documento/2098692/2025_12_29_ASSINADO_do3
- Cooperação Rede Mapas: https://rede.mapas.tec.br/noticias/instituto-fluir-integra-e-fortalece-a-rede-mapas/
- Laço Azul — Portaria SEFIC/MinC nº 420/2026 (reprodução): https://atlaspublico.com.br/regulacao/dou/portaria-sefic-minc-n-420-de-8-de-julho-de-2026-619868
- Laço é Azul — notícia: https://aredacao.com.br/apos-diagnostico-do-filho-pai-cria-evento-para-criancas-e-jovens-com-autismo-em-goiania/
- Proposta Mais Araguaia — certame e revogação: https://goias.gov.br/retomada/editais/01-2025/
- Dossiê institucional/proposta de 2025 (NÃO copiar dados pessoais): https://goias.gov.br/retomada/wp-content/uploads/sites/22/2025/04/proposta-instituto-fluir_compressed.pdf

**Nível de confiança:** alto para registros oficiais e URLs citadas; médio para textos de divulgação; desconhecido para inventário interno, abrangência real do site e dados atualizados de gestão.


## 8. Extração dirigida do WordPress/cPanel (ação pendente)

1. No WordPress: **Ferramentas → Exportar → Todo o conteúdo**. O XML WXR contém metadados e referências, mas **não contém os arquivos de mídia**; também não cobre necessariamente tudo que está nos plugins.
2. Pelo cPanel: gerar backup dos arquivos do site, banco MySQL, `wp-content/uploads`, configuração de plugins, formulários e eventuais conteúdos gerados no Elementor/ACF/shortcodes.
3. Se WP-CLI estiver disponível, conferir `wp post-type list`, `wp post list --post_type=any --format=csv`, `wp media list` (ou consulta equivalente) e `wp export --dir=...`.
4. Exportar lista de URLs pelo sitemap atual, Search Console e banco; guardar uma cópia de HTML/renderização das landing pages especiais.
5. Gerar `docs/migracao/urls.csv` com colunas `url_antiga,tipo,titulo,destino,status,redirect_301,validado_por`.
6. Migrar em prioridade: **projetos**, **parcerias MROSC**, páginas institucionais, notícias, documentos públicos e imagens com direitos verificados.
7. **Não** versionar `wp-config.php`, dumps MySQL, informações pessoais, diretórios privados nem credenciais no GitHub.
8. Verificar formulários e recursos dinâmicos do WordPress, pois site estático exige serviço externo seguro ou outra integração para executar inscrições e receber mensagens.

Referências: https://developer.wordpress.org/cli/commands/export/ ; https://docs.cpanel.net/cpanel/files/file-manager/


## 9. Evidência direta do WordPress recebida em 05/11/2026

**Este complemento substitui a condição anterior de inventário baseado exclusivamente em fontes externas.** Foram enviados 10 PDFs de capturas FireShot correspondentes a **9 páginas diferentes** (FAQ repetido). Todos foram inspecionados visualmente e seus links foram decodificados.

- **Auditoria página a página, dados de contato e limitações:** `docs/09_AUDITORIA_CAPTURAS_WORDPRESS.md`.
- **72 hyperlinks/URLs distintos recuperados:** `docs/10_URLS_EXTRAIDAS_CAPTURAS.csv` (**não são 72 páginas editoriais**).
- **29 rotas críticas e sugestões de tratamento:** `docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv`.
- **10 matérias visíveis na primeira página de Notícias:** `docs/12_NOTICIAS_IDENTIFICADAS.csv`; existe link para `/noticias/page/2/`.
- **Cinco links reais de download, mas sem PDF original entregue:** `docs/08_CATALOGO_DOCUMENTOS.csv`.
- **Conteúdo de História, Cultura e demais seções transcrito como rascunho:** pasta `sementes_conteudo/`.
- **Telefone oficial confirmado em 05/11/2026:** usar somente **(62) 99644-0254** na migração, inclusive links `tel:+5562996440254` e `https://wa.me/5562996440254`. URLs incorretas do inventário original são históricas e não devem ser publicadas.

**Observação sobre números do Raias:** a notícia de dezembro de 2025, vista na captura 018, registra **43 crianças no ciclo 2025** e a **meta de 300 em 2026**; o texto anterior deste levantamento citava fonte externa com 42. Registrar divergência de fontes e **não transformar meta em resultado**; validar relatório fotográfico/execução antes de exibir KPI no site novo.

**Observação sobre 2025 e transparência:** a página atual afirma que os projetos do exercício de 2025 foram executados sem captação de recursos públicos naquele período; a afirmação deve permanecer identificada como declaração publicada, sujeita a validação contábil. Não generalizar para todos os projetos/anos.
