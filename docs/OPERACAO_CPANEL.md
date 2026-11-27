# Operação do site estático e publicação futura

Preparado em 06/11/2026. O responsável determinou que staging e hospedagem
serão configurados **depois da validação local final**. Nenhum acesso cPanel,
push, alteração de DNS ou deploy foi realizado nesta preparação.

## O que já existe no repositório

- `.github/workflows/site.yml`: build, testes, artefato e jobs de deploy
  condicionados a habilitação explícita.
- `.cpanel.yml` e `scripts/deploy-cpanel.mjs`: build e publicação manual pelo
  Git Version Control do cPanel, seguindo a configuração do Conecta.
- `scripts/deploy-rsync.sh`: transferência futura por SSH/rsync, sem exclusão
  remota e sem criação automática de sentinela.
- `scripts/validate-deploy-target.sh`: conferência da pasta de destino usada
  tanto pelo cPanel quanto pelo envio via SSH do GitHub Actions.
- `scripts/validate-deploy-artifact.py`: valida `dist/`, formatos, ausência de
  symlinks/acervos brutos e política de indexação do ambiente.
- `scripts/smoke-deploy.py`: confere páginas, recursos e PDFs pela origem HTTPS,
  com autenticação Basic opcional de staging e sem encaminhar credenciais a
  outra origem ou a HTTP.
- `tests/deploy/`: testes offline com checkout temporário e transportes
  substituídos por processos locais. Não exigem conta, chave real ou servidor.

## Build pelo Git Version Control do cPanel

O mesmo VPS pode usar o Node 24, npm e rsync já usados pelo Conecta. O
`.cpanel.yml` prioriza `/opt/alt/alt-nodejs24/root/usr/bin` no CloudLinux e usa
os caminhos equivalentes do EasyApache como alternativas. O Fluir também
usa `python3` para validar o artefato. Node é necessário durante o build.
O Apache serve os arquivos estáticos de `dist/`.

1. Em **Git Version Control → Create**, clone `vitfera/institutofluir` em
   `repositories/institutofluir` ou outra pasta fora das raízes públicas.
   Use a branch `main`. Se o acesso ao GitHub já configurado na conta tiver
   leitura deste repositório, ele pode ser reaproveitado.
2. Em **Domínios**, confirme a raiz e o HTTPS do domínio de homologação do
   Fluir. Use uma pasta estática dedicada, separada do clone, do Conecta e do
   WordPress. Crie nela `.fluir-static-deploy` com o texto `fluir-static-site`.
3. No clone do Fluir, crie o `.env` com os valores do domínio e da pasta
   conferidos no passo anterior. Os nomes `SITE_URL` e `DEPLOYPATH` são os
   mesmos do Conecta. Use o caminho físico absoluto, sem barra final. A URL
   canônica do build continua `https://institutofluir.org.br`. O `.env` do
   clone contém apenas as configurações de publicação e fica fora do Git.

   ```dotenv
   SITE_URL=https://staging.institutofluir.org.br
   DEPLOYPATH=/home/usuario/sites/institutofluir-staging
   DEPLOY_ENVIRONMENT=staging
   SITE_DEPLOY_ENABLED=false
   ```

4. Para testar somente o build no Terminal do cPanel, rode no clone:

   ```bash
   PATH="/opt/alt/alt-nodejs24/root/usr/bin:/opt/cpanel/ea-nodejs24/bin:/opt/cpanel/ea-nodejs22/bin:$PATH:/usr/bin" \
     node scripts/deploy-cpanel.mjs --build-only
   ```

5. Quando a homologação estiver autorizada, ajuste `SITE_DEPLOY_ENABLED=true`
   no `.env` e use **Git Version Control → Manage → Pull or Deploy → Update
   from Remote → Deploy HEAD Commit**. O script instala pelo lockfile,
   compila Astro e Pagefind, valida `dist/` e só então roda o `rsync` local.
   O build usa um worker por pool para seguir a configuração do VPS e gera
   `noindex, nofollow` em staging. O envio preserva o `.htaccess` de staging
   e arquivos anteriores na pasta.
6. Confira HTTPS em `/`, `/projetos/` e `/transparencia/`, além da lupa,
   `/pagefind/pagefind.js`, `robots.txt` e os documentos aprovados.

O fluxo usa o GitHub como origem e o painel para atualizar o clone e publicar.
Um push direto ao clone gerenciado pelo cPanel dispararia o hook automático do
painel. Use apenas um fluxo de publicação por destino. O GitHub Actions pode
continuar fazendo o build e os testes, com os jobs de envio desabilitados se
aquele destino for gerenciado pelo painel.
[Publicação por Git no cPanel](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-deployment/#manual-or-pull-deployment)

Após a aprovação de corte, o caminho manual de produção usa
`DEPLOY_ENVIRONMENT=production`, `SITE_URL=https://institutofluir.org.br`,
a raiz estática de produção em `DEPLOYPATH` e o hash completo aprovado em
`DEPLOY_APPROVED_COMMIT`. Atualize pelo painel, confira `git rev-parse HEAD`
no clone e acione **Deploy HEAD Commit** para a versão aprovada. O script
recusa novos commits até que seu hash seja autorizado. Para retirar páginas
antes publicadas, prepare uma nova raiz estática em vez de depender da
sincronização para apagar arquivos antigos.

## Fluxo do GitHub Actions

| Evento | Comportamento |
| --- | --- |
| Pull request | Instala, verifica, testa e gera artefato sem deploy nem secrets |
| Push em main | Mesmo build; staging somente se SITE_DEPLOY_ENABLED=true |
| Execução manual validation | Verificação e artefato, sem deploy |
| Execução manual staging | Deploy só em main, com chave de habilitação e environment staging |
| Execução manual production | Build de produção, habilitação, aprovação do corte, confirmação textual e environment production |

Todos os testes de navegador comuns rodam no artefato staging, coerente com os
testes de noindex. Se production for solicitado manualmente, um segundo build
com PUBLIC_SITE_ENV=production gera o artefato final, seguido do verificador e
da validação específica de produção. O teste sintético de publicação também
exercita o modo production isoladamente. Artefatos têm retenção de 14 dias.

Os jobs usam Node da `.node-version`, `npm ci`, testes Node/Python, checagens
Astro/TypeScript, build + Pagefind, verificação do artefato, Chromium Playwright
e teste de publicação sintética. Permissão global: `contents: read`.
Checkout não persiste credenciais. Não há pull_request_target, workflow_run ou
download de artefatos de outra execução. O digest do download é obrigatório.
O job de build obtém o histórico completo e executa `check:git-privacy` para
impedir que os originais restritos conhecidos permaneçam em commits ancestrais.

As actions foram fixadas pelos SHAs conferidos nos repositórios oficiais:

| Action | Versão | SHA |
| --- | --- | --- |
| checkout | 7.0.1 | 3d3c42e5aac5ba805825da76410c181273ba90b1 |
| setup-node | 7.1.0 | 949feb2413d6458794dcd2491c4babbbce0c15c1 |
| upload-artifact | 7.0.2 | cf430e030ddbb5b0abf93d22962f4752f3646cd9 |
| download-artifact | 8.0.0 | 70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3 |

Referências oficiais conferidas:
[checkout](https://github.com/actions/checkout/releases/tag/v7.0.1),
[setup-node](https://github.com/actions/setup-node/releases/tag/v7.1.0),
[upload-artifact](https://github.com/actions/upload-artifact/releases/tag/v7.0.2),
[download-artifact](https://github.com/actions/download-artifact/releases/tag/v8.0.0).
Atualizar esses pins exige nova conferência; o workflow não segue tags móveis.

## Configuração posterior à validação local

1. Confirmar com o provedor que a conta dispõe de SSH com chave e rsync. Se
   houver apenas SFTP/FTPS, adaptar e testar o transporte em outro ciclo antes
   de habilitar deploy. Não utilizar FTP sem TLS.
2. Criar staging com docroot próprio, preferencialmente fora de public_html.
   Se houver herança de `.htaccess`, validar sua isolação. Não substituir o
   docroot do WordPress neste passo.
3. Proteger staging com TLS e autenticação HTTP ou acesso equivalente.
   Configurar a autenticação no provedor; o script preserva o `.htaccess`
   remoto de staging. Robots/noindex são adicionais, não controle de acesso.
4. Criar manualmente `.fluir-static-deploy` na pasta estática autorizada,
   contendo somente `fluir-static-site` e uma quebra de linha opcional.
   A sentinela confirma a escolha humana; o script nunca a cria.
5. Conferir a chave do host por canal confiável do provedor. Gravar known_hosts
   com o host exato ou `[host]:porta` se a porta não for 22. Não aceitar uma
   coleta ssh-keyscan sem conferência independente.
6. Criar os GitHub Environments staging e production com restrição de branch
   main. Em production, configurar required reviewers, impedir autoaprovação e
   restringir administradores conforme os recursos do plano GitHub. Não liberar
   o corte enquanto essas regras/processo de aprovação não forem confirmados.
7. Cadastrar os valores abaixo em Secrets/Variables. Manter os dois controles
   de habilitação desativados até a homologação correspondente.

| Local | Nome | Finalidade |
| --- | --- | --- |
| Repository variable | SITE_DEPLOY_ENABLED | Default ausente/false; true habilita jobs de envio |
| Repository variable | PRODUCTION_CUTOVER_APPROVED | Default ausente/false; true somente após aprovação explícita do corte |
| Environment secret | DEPLOY_HOST | Host SSH verificado |
| Environment secret | DEPLOY_USER | Usuário restrito de deploy |
| Environment secret | DEPLOY_SSH_KEY | Chave privada de deploy sem senha interativa |
| Environment secret | DEPLOY_KNOWN_HOSTS | Chave previamente conferida do servidor |
| Environment variable | DEPLOY_PATH | Diretório remoto absoluto, dedicado, sem barra final |
| Environment variable | DEPLOY_PORT | Porta SSH; default 22 |
| Environment variable | DEPLOY_URL | Origem HTTPS do ambiente, sem credenciais, query ou subdiretório |
| production variable | DEPLOY_APPROVAL_REF | Referência da aprovação registrada para o corte |
| staging secret | DEPLOY_HTTP_USER | Usuário da proteção HTTP, quando aplicável |
| staging secret | DEPLOY_HTTP_PASSWORD | Senha da proteção HTTP, quando aplicável |

Na execução manual de produção, selecionar production e informar exatamente
PUBLICAR PRODUCAO no campo de confirmação. Isso não substitui a aprovação
institucional nem a configuração de reviewers do environment. Não é necessário
habilitar SITE_DEPLOY_ENABLED para rodar somente a validação.

## Proteções do transporte

O script rejeita variáveis ausentes, hosts/usuários/portas inválidos e caminhos
como `/`, `/home/usuario`, `~`, `..`, espaços ou operadores de shell. Também
valida a origem HTTPS e a compatibilidade da política de indexação do artefato.

Antes de rsync, verifica o caminho físico remoto, sentinela, ausência de
wp-config.php/wp-admin/wp-content e ausência de symlinks dentro da árvore de
destino. Chaves temporárias recebem permissões restritas e são removidas na
saída, inclusive em falhas. Não carrega configuração SSH local, não encaminha
agent, não aceita senha interativa e exige StrictHostKeyChecking=yes.

Somente dist/ é transferido. Não há --delete nem limpeza remota. A sentinela
é excluída do envio; `.htaccess` também é excluído em staging para preservar a
proteção do provedor. Em produção, somente um `.htaccess` revisado no artefato
pode ser transferido. O envio usa delay-updates; isso reduz arquivos parciais,
mas não transforma toda a publicação em uma troca atômica de release.

Após transferência, a verificação HTTPS precisa passar para reportar sucesso.
Uma falha HTTP após envio deixa o job com erro; não há rollback destrutivo
automático. A alteração pode já ter ocorrido e exige conferência do operador.

## Corte, backup e rollback

1. Registrar aprovação de conteúdo, PDFs, acessibilidade, redirects e
   transparência; validar hospedagem em staging e o fluxo das inscrições.
2. Fazer backup final de arquivos e banco do WordPress e testar sua recuperação
   em ambiente seguro. Não enviar backup, XML bruto ou banco ao GitHub.
3. Registrar versão/commit de origem, hashes dos artefatos, docroot atual,
   configuração HTTPS/.htaccess e procedimento de reversão do provedor.
4. Agendar a janela e obter aprovação explícita. Preservar MX/e-mail/DNS.
5. Preparar diretório estático vazio/dedicado e sentinela. Se produção usar o
   antigo docroot, retirar o WordPress de forma controlada somente após o backup
   e autorização. O script aborta enquanto encontrar WordPress no destino.
6. Configurar reviewers, variáveis e referência da aprovação; executar o
   workflow manual de produção. Conferir páginas, busca, documentos e redirects.
7. Em falha, desabilitar os dois controles e interromper novos envios. Manter a
   evidência do job/artefato; reverter o docroot/configuração para a cópia íntegra
   do WordPress ou para a última release estática validada, pelo procedimento
   previamente testado. Não restaurar banco ou apagar pastas por tentativa.
8. Conferir HTTPS, contato, inscrições e MX após a reversão. Não descartar o
   backup anterior até o aceite e o prazo de guarda definido pelo responsável.

## Verificação local desta preparação

```bash
python3 -m unittest discover -s tests/deploy -v
bash -n scripts/deploy-rsync.sh
python3 scripts/validate-deploy-artifact.py staging
```

O último comando exige um build local/staging já existente. Os testes exercitam
sentinela ausente/divergente, WordPress, symlinks, origem de arquivos, diretórios
e credenciais inválidos, host key, ativação, produção sem aprovação, falha de
rsync, falha HTTP e confidencialidade do transporte. Os testes HTTP usam
respostas locais simuladas e cobrem redirecionamento externo/downgrade e tipo
de recurso incorreto.

Em 27/11/2026, 24 testes de deploy passaram. A tarefa de `.cpanel.yml` foi
executada em uma cópia temporária no macOS com Node 24.22.3, `npm ci`, Astro,
Pagefind e `rsync` reais. As configurações simuladas de staging e produção
geraram 24 HTMLs, 22 páginas indexadas pelo Pagefind e 81 arquivos estáticos
cada. A conferência confirmou as políticas de indexação, a proteção de
`.htaccess` em staging e a exclusão dos rascunhos. A execução no VPS ainda
precisa ser conferida com `--build-only` antes da primeira publicação.

Esta evidência valida a preparação offline. O workflow ainda deve executar no
GitHub e o transporte ainda deve ser homologado na hospedagem real, que será
configurada somente depois do aceite local.
