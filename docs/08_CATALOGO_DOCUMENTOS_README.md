# Catálogo dos documentos identificados em capturas WordPress

**Atualização:** 05/11/2026. O arquivo `docs/08_CATALOGO_DOCUMENTOS.csv` traz **cinco registros de documentos com links de download**, vistos nas capturas 016 e 017. **Não foram recebidos os cinco documentos originais.** Os dez PDFs enviados pelo usuário são capturas de páginas completas FireShot, e não esses arquivos.

## Documentos identificados como links

- Estatuto Social, Cartão CNPJ, Ata Eletiva 2021 e Ata Eletiva 2024, na página Transparência (captura 017).
- Organograma Instituto Fluir, na página Institucional (captura 016).

Além disso, a página Transparência lista acordeões de **Demonstrações Contábeis e Financeiras 2022, 2023, 2024 e 2025**, todos fechados. **Não cadastrar esses quatro anos como quatro arquivos PDF** sem obter a listagem interna; um ano pode ter zero, um ou vários documentos.

A notícia `Festival das Minas` menciona arquivos de termo de fomento, plano de trabalho ajustado e edital de cotação eletrônica; a notícia `Raias do Amanhã` menciona relatório fotográfico e comprovantes. Tratam-se de **referências textuais sem arquivos originais fornecidos**. Não publicar materiais que ainda não foram recuperados e revisados.

## Como preencher cada registro depois de obter o arquivo

- Atualizar `nome_arquivo`, `data_documento`, `paginas`, `resumo`, `url_antiga`, `destino`, datas e relações documentadas.
- Uma linha por **arquivo/versão**, não por título genérico, ano ou seção.
- `projeto_slug` e `parceria_slug` apenas quando a relação estiver comprovada.
- `aprovado_publicacao = sim` somente após verificação institucional, jurídica, LGPD e direitos de uso.
- `acessivel = sim` só depois de teste do PDF real; `html_equivalente` aponta a versão HTML acessível quando necessário.
- `status_inventario`: `pendente`, `analisado`, `revisao`, `aprovado` ou `descartado`.
- Ao migrar um link `/download/...`, verificar se existem links externos que dependam do arquivo para decidir entre preservação do download e redirecionamento à ficha HTML.

**Não versionar no GitHub:** dumps do WordPress, documentos de identidade, arquivos sigilosos, dados de crianças ou documentação contendo dados pessoais além do necessário. O acervo original deve permanecer em armazenamento apropriado para análise e guarda institucional.
