# Festival das Minas — instrumentos recuperados para conferência

## Estado da publicação em 11/12/2026

A ficha da parceria apresenta um resumo documental. O Termo de Fomento tem
cópia textual para consulta e versão HTML. O Plano de Trabalho também tem
cópia para consulta e versão HTML. As versões de consulta registram
o conteúdo dos instrumentos e as diferenças de data e local.
Os pontos sobre liberações, prestação de contas e equipe permanecem
no resumo da parceria em `/transparencia/parcerias/festival-das-minas-986985-2025/`.

O registro abaixo descreve a recuperação inicial.

Estado após integração local: a parceria
`festival-das-minas-986985-2025` e duas fichas documentais estão em rascunho.
As cópias de consulta saneadas foram incorporadas a `src/assets/documentos/`,
com hashes e proveniência no catálogo `arquivos-versionados.csv` (29 PDFs no
acervo atual). Os originais continuam fora do Git. O relato abaixo registra
a recuperação e as pendências documentais, sem aprovação de publicação.

Conferência técnica em 06/11/2026, sem publicação, alteração de conteúdo do site
ou aprovação institucional. Fonte: post WordPress **6948**, “Festival das Minas”,
publicado em 03/09/2026, recuperado do XML fornecido. A URL registrada na fonte é
[a página do projeto](https://institutofluir.org.br/projetos/festival-das-minas/).

## Recuperação efetiva

O post contém links individuais do Google Drive para um termo de fomento, um
plano de trabalho e o edital. Foram consultados **somente os dois primeiros**.
Os PDFs foram recuperados por acesso público normal, sem login, cookies,
contorno de permissões ou download de pastas. Nenhum arquivo de recibos, notas
ou participantes do projeto Raias do Amanhã foi consultado nesta frente.

As páginas de visualização e os downloads responderam HTTP 200. A resposta de
download usou MIME application/octet-stream; o cabeçalho PDF e a abertura no
leitor foram conferidos. O curl do macOS manteve a verificação TLS habilitada.
A primeira tentativa com urllib falhou na cadeia de certificados do Python;
isso não foi tratado como recusa de acesso nem contornado com TLS desativado.

| Referência no XML | Arquivo temporário | Páginas | Bytes | SHA-256 |
| --- | --- | ---: | ---: | --- |
| 2. TERMO DE FOMENTO | termo-de-fomento.pdf | 24 | 213.729 | 1f469d28aca1877578e8fc6ca113db34b03dfab50d48b4f87a444790f55d24fb |
| Ajuste Projeto Festival das Minas 2026 - Instituto_Fluir.docx.pdf | plano-de-trabalho.pdf | 35 | 551.534 | 90ee1cba03d66d41ffbaf9cf0f2554aa3b869d9e1eeb4dd962c09d55715e043a |

Os originais e as referências individuais permanecem em
`/private/tmp/fluir-instrumentos/`, fora de src/, public/, dist/ e Git. Não
dependem de login, mas acesso público não significa autorização de republicação
nem ausência de dados pessoais. Não foram incorporados ao catálogo dos 27 PDFs.

## Campos confirmados no instrumento

| Campo | Evidência | Limite |
| --- | --- | --- |
| Instrumento | Termo de Fomento **986985/2025**, p. 1 | Número do instrumento, distinto do processo SEI |
| Processo | **01400.034767/2025-59**, p. 1 | Identificador administrativo da fonte |
| Órgão | Ministério da Cultura — Secretaria de Articulação Federativa e Comitês de Cultura, p. 1–2 | Preservar identificação documental; não substituir por outro apoiador |
| Assinaturas | Registro textual de três assinaturas em **24/12/2025**, última às 13h55, p. 24 | Não foi realizada validação criptográfica/SEI; nomes não são necessários ao cadastro público resumido |
| Vigência | **12 meses a partir da última assinatura**, cláusula terceira, p. 2 | A cláusula permite prorrogações. Não fixar término atual sem conferir aditivos e atos posteriores |
| Valor global pactuado | **R$ 200.000,00**, cláusula quarta, p. 2 | Valor previsto no instrumento; não comprova captação, crédito em conta, pagamento ou execução |
| Liberação | Previsão de **uma parcela**, cláusula quinta, p. 2–3 | Não há comprovante de liberação efetiva nos dois arquivos examinados |

Objeto literal registrado na cláusula primeira, p. 1:

> Realização do Festival das Minas, evento cultural multilinguagens com foco na valorização da mulher na cultura e no empreendedorismo criativo, composto por feira de empreendedoras, shows musicais exclusivamente femininos, rodas de diálogo e ações de sustentabilidade e inclusão. O evento ocorrerá nos dias 7 e 8 de março de 2026 no Hub Goiás, em Goiânia (GO), com acesso gratuito e programação aberta ao público.

## Divergência entre termo e plano

O plano de trabalho recuperado contém objeto com **8 e 9 de agosto de 2026**
na **Praça do Imigrante Italiano / Ginásio de Esportes — Jardim América,
Goiânia**, p. 2–3. Isso diverge das datas de março e do Hub Goiás descritos no
termo. O plano indica a proposta Transferegov **062390/2025**, p. 2.

Os dois arquivos não incluem o ato que aprova essa alteração de data/local.
O nome “Ajuste” não comprova sozinho que a alteração foi formalmente aprovada.
Não substituir o objeto oficial do termo pelo texto do plano nem apresentar
qualquer uma dessas datas como execução realizada sem a documentação posterior.

## Prestação de contas e equipe

O termo prevê prestação anual, conforme exercício contado da primeira liberação
(p. 15), e relatório final até 90 dias após o término da vigência, com possibilidade
de prorrogação prevista no próprio instrumento (p. 18). O prazo contratual de
análise aparece na p. 21. Esses prazos relativos não informam a data efetiva de
apresentação, a situação atual ou o resultado conclusivo.

O plano tem seção de profissionais a contratar com recursos do projeto
(p. 26–34): coordenação geral, coordenação executiva, coordenação de produção e
produção executiva. Isso é planejamento, não comprovação de contratação ou
pagamento. Confirmar aplicabilidade, exercício, funções e remuneração pública
exigível com a documentação institucional; valores não apurados ficam nulos.

## Privacidade e acessibilidade

A triagem nativa encontrou **cinco padrões CPF validáveis no plano**, além de
marcadores de identificação, residência e assinatura. No termo não houve CPF
detectado na extração de texto, mas existem marcadores de identificação,
residência e assinatura. Ausência de detecção não é prova de ausência de dados;
OCR integral e inspeção visual continuam necessários.

Ambos possuem texto extraível em todas as páginas. Isso não certifica estrutura,
ordem de leitura, idioma, conteúdo equivalente ou conformidade de acessibilidade.
Não copiar os originais para o repositório. Qualquer derivado público precisa
de saneamento, aviso de versão de consulta e revisão; a alteração pode eliminar
a validade da assinatura digital do original.

## Pendências concretas antes de liberar a parceria

- Confirmar autenticidade e situação do instrumento no processo/plataforma
  oficial, incluindo publicação, aditivos e alterações aprovadas do plano.
- Resolver documentalmente a divergência de datas e local.
- Obter situação financeira atual e comprovantes de cada liberação; não usar
  a parcela prevista como repasse realizado nem preencher ausência com zero.
- Confirmar vigência consolidada, datas previstas/efetivas de contas, prazo de
  análise aplicável e eventual conclusão, conforme o estado real.
- Conferir equipe remunerada, exercício, totais e funções aplicáveis.
- Preparar cópias adequadas para divulgação e revisão de privacidade e
  acessibilidade, mantendo originais sob controle documental.

Há evidência suficiente para **um cadastro de trabalho em rascunho**, relacionado
ao projeto Festival das Minas. Não há evidência suficiente nesta conferência
para liberar uma página pública completa de parceria. Metadados sugeridos e
referências por página foram preparados em
`/private/tmp/fluir-instrumentos/draft-metadata.json` para integração pelo agente
principal, sem alterar conteúdo, schemas ou assets nesta frente.
