# Saneamento do histórico Git local

Executado em 06/11/2026, antes de qualquer push. O remoto
`https://github.com/vitfera/institutofluir.git` não tinha referências na
conferência imediatamente anterior à operação. Staging, produção, DNS e
WordPress não foram alterados.

## Escopo e evidência

Treze PDFs originais com identificadores haviam entrado no commit local de
recuperação. Seus blobs exatos, identificados por SHA-256 no catálogo
`migracao/originais-restritos.json`, foram substituídos no histórico da main
pelas cópias de consulta saneadas já presentes no checkout final. Os dois
instrumentos recuperados posteriormente entraram apenas como derivados.

`scripts/prepare-clean-history.py` preparou um repositório bare separado.
O verificador de privacidade passou nessa cópia antes da aplicação. A troca
local foi feita por importação de objetos e atualização atômica da referência,
condicionada ao HEAD anterior. Não houve reset, exclusão, GC ou force-push.

| Conferência | Resultado |
| --- | --- |
| HEAD anterior | `6a82b573c29e7402db137847fad5e82302289f26` |
| HEAD saneado antes da documentação final | `76290c98142ffd35bee57557632463b7cc7b3328` |
| Árvore final idêntica nas duas versões | `7125fdea11ce9185d9fcd7ef56438755980a7dbe` |
| Commits preservados nessa operação | 11, com mensagens, autores, responsáveis pelo commit e datas iguais |
| Blobs originais substituídos | 13 |
| Primeiros cinco commits | IDs preservados |
| Checkout após troca | Limpo |
| Remoto | Nenhuma referência alterada; nenhum push |

O commit de recuperação mudou de `c467b6d` para `3d1b033`; referências antigas
nos relatórios registram o estado anterior. Commits de documentação posteriores
à operação acrescentam seus próprios IDs sem modificar essa evidência.

## Backup privado recuperável

Antes da troca, foi criado um bundle com **todo o histórico da main**, sem
pré-requisitos. `git bundle verify` confirmou a integridade e a referência
`6a82b573c29e7402db137847fad5e82302289f26 refs/heads/main`.

Local: `~/Library/Application Support/InstitutoFluir/Backups/git-20261106-7fr1o8dp/before.bundle`.
O diretório privado fica fora de htdocs e do repositório; o bundle tem permissão
0600 e 82.434.942 bytes. SHA-256:
`5e8046f0db5f7052d8e94c8c7cb56b9099fc0f1a841335c9a1c1a6f10b8b780e`.

Esse backup contém os originais restritos. Não enviar ao GitHub, publicar ou
colocar em pasta servida pelo MAMP. Se necessário, recuperar em outro diretório
privado e conferir a referência acima, sem substituir o projeto ativo.

Objetos antigos, reflog e referências internas do Codex foram preservados
localmente. A operação remove os originais conhecidos da ancestralidade da
main; não promete apagamento físico das fontes ou saneamento de toda referência
interna da ferramenta. Não usar envio em espelho nem incluir backups.

## Proteção contínua

O hook `.githooks/pre-push` está ativo neste checkout. Verifica o histórico das
referências que seriam enviadas, incluindo arquivos renomeados. O CI obtém o
histórico completo e executa a mesma barreira. Em clone novo:

```bash
git config --local core.hooksPath .githooks
npm run check:git-privacy
```

O guard rejeita apenas os originais especificamente catalogados; não é um
detector geral de dados pessoais. Cópias de consulta continuam em rascunho e
dependem de revisão humana de privacidade, conteúdo e acessibilidade.
