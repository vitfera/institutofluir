# Auditoria técnica dos documentos

Data: 06/11/2026. Acervo examinado: 27 PDFs catalogados de transparência, 111 páginas. Foram combinadas a extração nativa do PDFKit e a leitura OCR do Vision em todas as páginas, sem upload. O diagnóstico não libera publicação nem certifica acessibilidade.

## Resultado do acervo original

- Os 27 arquivos abriram. Quinze PDFs têm texto nativo suficiente nas páginas; 12 dependem de OCR para o corpo. A leitura integral abrangeu 111 páginas sem falha de OCR.
- 6 PDFs contêm árvore de estrutura; presença de tags não comprova ordem de leitura, semântica de tabela ou conformidade WCAG. Os demais não apresentam essa árvore.
- 22 PDFs não declaram idioma. O relatório financeiro 2025 declara en; outros usam pt ou pt_BR. É necessário conferir a leitura real e a configuração do idioma.
- 13 PDFs têm regiões compatíveis com CPF de dígito verificador válido. Foram registrados apenas contagens, coordenadas e hashes; nenhum identificador completo foi reproduzido neste relatório ou CSV.
- As atas eletivas 2021 e 2024 também contêm trechos de qualificação com referências a identidade e residência. A cópia de consulta exige saneamento desses trechos e revisão humana.
- As referências a termos de fomento/colaboração encontradas no edital e estatuto não comprovam um instrumento celebrado: anexos-modelo e regras estatutárias não substituem termo assinado e dados financeiros verificados. A análise dos dois instrumentos recuperados posteriormente está separada em docs/migracao/INSTRUMENTOS_PENDENTES.md.

## Diagnóstico por arquivo

| Documento | Páginas | Texto nativo | Árvore | Idioma | Regiões CPF | Ação principal |
| --- | ---: | ---: | --- | --- | ---: | --- |
| Ata de Apreciação de Contas 2025 | 5 | 5 | presente | pt_BR | 2 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| ATA de Aprovação das Contas 2024 | 2 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Ata Eletiva 2021 | 7 | 0 | ausente | ausente | 20 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Ata Eletiva 2024 | 5 | 0 | ausente | ausente | 9 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Ata - Exame dos Documentos Contábeis 2024 | 2 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Ata - Exame dos Documentos Contábeis 2025 | 3 | 3 | presente | pt | 1 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Balanço Patrimonial 2022 | 2 | 0 | ausente | ausente | 2 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Balanço Patrimonial 2023 | 2 | 0 | ausente | ausente | 2 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Balanço Patrimonial 2024 | 1 | 1 | ausente | ausente | 1 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Balanço Patrimonial 2025 | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |
| Cartão CNPJ | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |
| DRE 2022 | 1 | 0 | ausente | ausente | 2 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| DRE 2023 | 1 | 0 | ausente | ausente | 2 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| DRE 2024 | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |
| DRE 2025 | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |
| Edital de Cotação Eletrônica 001/2026 | 39 | 39 | presente | pt_BR | 0 | conferir convenção do idioma declarado no PDF |
| Estatuto Social | 12 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Organograma Instituto Fluir | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |
| Parecer do Conselho Fiscal 2022 | 1 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Parecer do Conselho Fiscal 2023 | 1 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Parecer do Conselho Fiscal 2024 | 1 | 0 | ausente | ausente | 0 | providenciar corpo pesquisável e versão HTML equivalente revisada |
| Parecer do Conselho Fiscal 2025 | 4 | 4 | ausente | ausente | 3 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Recibo de Entrega de Escrituração Contábil Digital 2025 | 1 | 1 | ausente | ausente | 6 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Relatório Financeiro 2025 | 3 | 3 | presente | en | 1 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Relatório Técnico 2024 | 4 | 4 | presente | pt | 1 | substituir cópia versionada pelo derivado conferido; validar tarjas e assinatura na revisão humana |
| Relatório Técnico 2025 | 8 | 8 | presente | ausente | 0 | definir idioma do PDF e conferir leitura |
| Termos de Abertura e Encerramento 2025 | 1 | 1 | ausente | ausente | 0 | remediar estrutura/ordem de leitura ou criar alternativa HTML equivalente |

O CSV [auditoria-documentos.csv](auditoria-documentos.csv) contém hash, tamanho, metadados, sinais e ações para cada arquivo. As contagens são regiões de triagem, não número de pessoas distintas. Ausência de sinal automático não prova ausência de dado pessoal.

## Cópias de consulta e restrições

As cópias são derivadas técnicas para conferência, com tarjas nas regiões diagnosticadas, trechos de qualificação pessoal e códigos/faixas visuais de assinatura. Cada página recebe aviso de que é cópia para consulta, com dados removidos, e que a assinatura só pode ser validada no original.

O derivado é um PDF novo: recebe somente raster saneado e o aviso. Nenhum objeto do PDF original é importado. Isso descarta certificados/assinaturas digitais, AcroForm, anexos, DSS, Perms, metadados XML e textos ocultos de origem. A assinatura original não é preservada. O corpo rasterizado perde estrutura e texto selecionável; o aviso pesquisável não torna o corpo acessível. A versão não é declarada PDF acessível e deve receber alternativa HTML/revisão de conteúdo.

Uma primeira leitura automática sem sinais residuais não foi suficiente: a inspeção visual encontrou um identificador quebrado em duas linhas no bloco de assinatura. O detector passou a aceitar quebras e o saneamento passou a tratar as faixas visuais de assinatura. Esta limitação e a necessidade de inspeção humana permanecem documentadas; nenhum resultado é descrito como “risco zero”.

## Reexecução local

O diagnóstico usa macOS/PDFKit/Vision. A compilação e a leitura são locais. O Vision precisou de execução fora do sandbox para alocar buffers CoreVideo; sob o sandbox retornava erro -6662. Nenhum serviço remoto foi usado.

```bash
bash scripts/audit-documents.sh --self-test
bash scripts/audit-documents.sh src/assets/documentos --no-ocr > /private/tmp/fluir-native.jsonl
bash scripts/audit-documents.sh src/assets/documentos --force-ocr > /private/tmp/fluir-ocr.jsonl
python3 scripts/audit-documents-merge.py --native /private/tmp/fluir-native.jsonl --ocr /private/tmp/fluir-ocr.jsonl --output /private/tmp/fluir-combined.jsonl
```

O saneamento usa PyMuPDF 1.26.5 no ambiente temporário /private/tmp/fluir-pdf-tools. scripts/redact-documents.py exige hash correspondente e OCR integral sem falhas, recusa sobrescrita e links simbólicos e gera derivados em diretório separado. Não faz aprovação institucional ou edição dos originais. Os três testes sintéticos de tests/document-audit/ verificam tarjas em pixels, ausência dos objetos de origem, fonte intacta e rejeição de diagnósticos/caminhos/destinos inválidos.

## Antes de qualquer GitHub/publicação

O commit local anterior c467b6d continha PDFs originais anteriores ao diagnóstico. Trocar os arquivos na ponta da branch não os remove desse histórico. Após esta auditoria, a main local foi saneada com substituição dos 13 blobs, backup privado verificado e preservação da árvore final/metadados. O commit de recuperação passou a 3d1b033. Não houve push nem exclusão dos originais privados. Ver [GIT_SANEAMENTO.md](../GIT_SANEAMENTO.md).

Publicação exige revisão de privacidade, conteúdo e acessibilidade por documento. Contabilidade valida os demonstrativos e sua interpretação; direção valida atas, mandatos e versões públicas; comunicação/coordenação valida fotografias e dados de participantes. Documentos e parcerias continuam em rascunho até essas decisões.

## Conferência final das 13 cópias de consulta

Foram geradas 13 cópias, com 39 páginas e 20,107,386 bytes no total. A conferência final aplicou OCR a todas as 39 páginas usando o detector de números com quebras de linha: nenhuma falha de leitura e nenhum padrão CPF validável residual foi detectado. A amostra visual do balanço 2024 confirmou a remoção das faixas de assinatura, mantendo tabela/cabeçalho legíveis. Esse é resultado de saneamento técnico automatizado e inspeção de amostra, não garantia de ausência de todo dado pessoal nem aprovação de publicação.

Os hashes de origem e destino estão no CSV. As fontes originais permaneceram intactas; os derivados foram gerados em diretório temporário separado. As versões anteriores à correção de quebras de linha não devem ser usadas.

Os 13 derivados foram conferidos quanto à ausência de anexos, widgets, AcroForm, DSS, Perms e metadados XML; o aviso aparece em todas as páginas. Imagens e tabelas são rasters: acessibilidade e equivalência de conteúdo permanecem para revisão humana, especialmente após ocultação de qualificação nas atas.

## Instrumentos recuperados posteriormente — acervo separado

Os dois instrumentos ligados à fonte recuperada posteriormente não fazem parte do catálogo inicial de 27 PDFs. Foram examinadas suas 59 páginas por extração nativa e OCR integral: o plano de trabalho contém cinco regiões compatíveis com CPF e referências de identidade/residência; o termo contém trechos de qualificação pessoal, embora não tenha apresentado CPF validável no detector.

Foram criadas cópias de consulta de ambos, mantendo o original separado. A segunda leitura OCR das 59 páginas derivadas terminou sem falhas e sem padrão CPF validável residual. Os anexos, widgets, AcroForm, DSS, Perms e XML também foram conferidos como ausentes; cada página tem o aviso de derivação. Os arquivos continuam pendentes de conferência humana, sem comprovação de PDF acessível ou assinatura digital original.

| Arquivo | Páginas | SHA-256 original | SHA-256 consulta | Bytes consulta |
| --- | ---: | --- | --- | ---: |
| plano-de-trabalho.pdf | 35 | 90ee1cba03d66d41ffbaf9cf0f2554aa3b869d9e1eeb4dd962c09d55715e043a | 88ba98140a7e260b9b0e88d03fec202f680e43ff1f32c5fa90f99daf54a1372e | 14840416 |
| termo-de-fomento.pdf | 24 | 1f469d28aca1877578e8fc6ca113db34b03dfab50d48b4f87a444790f55d24fb | 6c36a55d040c4025173e6dacd0edaa782482629847ab67744ba27e3361fc94d6 | 19484519 |

A classificação e extração dos campos institucionais dos instrumentos estão em [INSTRUMENTOS_PENDENTES.md](INSTRUMENTOS_PENDENTES.md). Esse relatório não infere transferência efetiva, execução ou situação de contas a partir do valor pactuado.
