# Modelos editoriais Markdown para Instituto Fluir

Todos os exemplos são **modelos de estrutura**; não são documentos oficiais, não autorizam publicação de fatos e devem iniciar com `draft: true`. O Codex deverá definir os schemas Zod compatíveis, valores enumerados e validação cruzada de IDs.

## 1. Projeto `src/content/projetos/nome-do-projeto.md`

```md
---
title: "Nome do projeto"
description: "Resumo institucional a validar"
area: "Cultura"
status: "em-planejamento"
city: "Goiânia"
dateStart: null
dateEnd: null
cover: null
featured: false
draft: true
partnerships: []
gallery: []
gallerySources: []
indicators: []
updatedAt: null
---

# Nome do projeto

## Apresentação

[Descrição aprovada pela equipe]

## Objetivos

[Objetivos confirmados]

## Atividades

[Atividades desenvolvidas, com datas]

## Resultados e impacto

[Resultados verificados; distinguir meta e realizado]

## Parceiros

[Informações confirmadas]
```

Quando houver várias parcerias, preencher `partnerships: ["slug-parceria-a", "slug-parceria-b"]` e validar os alvos no build.

`gallery` recebe imagens próprias com `src`, `alt`, `width` e `height`.
Alternativamente, `gallerySources` seleciona os slugs das notícias cujas imagens
devem compor a galeria. A seleção exige vínculo da notícia com o projeto e respeita
a visibilidade editorial: fotos de notícias em rascunho só aparecem em dev.
A galeria própria tem prioridade; arquivos repetidos são exibidos uma única vez.
Sem imagens disponíveis, a página mantém um espaço para registros futuros.
As imagens abrem em um modal na própria página, com setas, teclado, gesto
horizontal no celular e retorno de foco ao fechar. Sem JavaScript, os links
continuam dando acesso à imagem na mesma aba.

## 2. Transparência/MROSC `src/content/parcerias/identificador.md`

```md
---
title: "Parceria pública — denominação oficial"
draft: true
signedAt: null
instrumentType: null
instrumentNumber: null
governmentBody: null
officialObject: null
organization:
  name: "Instituto Fluir"
  cnpj: "45.574.799/0001-68"  # confirmar cadastro atual
financial:
  totalAmount: null
  releasedStatus: "a-verificar" # não confundir ausência de dado com zero
  releases: []
accountability:
  status: "a-verificar"
  expectedSubmissionDate: null
  submittedAt: null
  analysisDeadline: null
  conclusion: null
teamCompensation:
  applicability: "a-verificar"
  fiscalYear: null
  totalAmount: null
  roles: []
relatedProjects: []
publicDocumentIds: []
verifiedAt: null
verificationSource: null
---

# Apresentação da parceria

[Publicar após conferência do instrumento e transparência mínima da Lei 13.019/2014.]
```

**Schema:** `draft: false` deve exigir campos aplicáveis e verificados. Para `releases`, cada registro financeiro terá `date`, `amount`, `source`. Para equipe, funções e remuneração prevista no exercício precisam ser explicitadas quando aplicável. Campos ainda não verificáveis devem registrar situação transparente, não serem inventados.

## 3. Documento público `src/content/documentos/estatuto.md`

```md
---
title: "Estatuto social — versão aprovada"
description: "Identificação, versão e contexto do documento"
kind: "institucional"
publicationDate: null
referenceYear: null
file: null
sourceUrl: null
previousUrl: null
relatedProjects: []
relatedPartnerships: []
keywords: ["institucional", "estatuto"]
accessiblePdf: false
htmlEquivalentUrl: null
draft: true
---

# Sobre este documento

[Resumo textual público, objetivo e fiel ao documento]

## Acessibilidade

[Se houver restrição de acessibilidade no PDF, indicar alternativa HTML e contato para solicitar formato acessível]
```

O campo `file` deve apontar **somente** a um PDF público previamente revisado, sob `/documentos-publicos/...`. Documento sem revisão não deve entrar em `public/` nem em indexação.

## 4. Notícia `src/content/noticias/exemplo.md`

```md
---
title: "Título da notícia"
summary: "Resumo"
date: null
category: "Projetos"
cover: null
draft: true
relatedProjects: []
relatedPartnerships: []
---

# Notícia

[Texto revisado, fotos autorizadas, créditos e fontes]
```

## 5. Campos e convenções

| Campo | Convenção |
| --- | --- |
| `draft` | `true` não gera rota nem aparece em buscas e sitemap |
| `status` | Enumerado por coleção e revisado com equipe institucional |
| `dateStart/dateEnd` | Data real, nunca data estimada exibida como fato |
| `cover` | Imagem pública aprovada com `alt` contextual no componente |
| `partnerships/relatedProjects` | Lista de slugs conhecidos, relações verificadas durante build |
| `releasedStatus` | Valor explícito: `a-verificar`, `sem-liberacao-confirmada`, `com-liberacoes` conforme prova |
| `sourceUrl` | Fonte pública estável ou registro documental interno, sem segredos |
| `verifiedAt` | Data em que a informação foi conferida com documento válido |

Conteúdos em português brasileiro. Componentes `.astro` contêm apresentação, não os textos editoriais finais. Nunca inserir nos modelos números ou datas que não vieram de documento aprovado.
