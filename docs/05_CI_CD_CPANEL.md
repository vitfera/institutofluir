# Build no GitHub e deploy seguro no cPanel

## Premissas

- Site estático em **Astro**; repositório GitHub como fonte única; conteúdo em `.md`/`.mdx`.
- GitHub Actions gera `dist/` (HTML, CSS, JavaScript, imagens, PDFs e índice Pagefind).
- **Nenhum Node/PHP/CMS precisa executar no cPanel** para servir o site.
- Produção é o domínio `institutofluir.org.br`. Enquanto WordPress estiver ativo, deploy apenas em homologação separada.

No VPS do Conecta, também é possível compilar pelo Git Version Control do
cPanel e publicar manualmente a partir do clone. Veja a [configuração do
build no painel](OPERACAO_CPANEL.md#build-pelo-git-version-control-do-cpanel).

## Eventos

| Evento | Resultado |
| --- | --- |
| Pull request | `npm ci`, checagens, `npm run build` (Astro + Pagefind), auditoria automatizada; **sem deploy** |
| Push em `main` | Build + **deploy em staging** se a chave `SITE_DEPLOY_ENABLED` estiver habilitada |
| `workflow_dispatch` com alvo staging | Build + deploy manual staging, se habilitado |
| `workflow_dispatch` com alvo production | Build + **deploy manual em produção**, sujeito à aprovação do ambiente GitHub e corte autorizado |

O modelo de workflow está em `.github/workflows/site.yml`; o script em `scripts/deploy-rsync.sh`. **São modelos para o Codex adaptar ao aplicativo criado, não evidência de que a hospedagem atual já aceita SSH/rsync.**

## Configurar cPanel para staging

1. Criar `staging.institutofluir.org.br`, se possível com **docroot independente da pasta WordPress**. Caso o provedor imponha subdiretório sob `public_html`, conferir herança de `.htaccess` e isolação antes de usar.
2. Preferir acesso SSH com chave restrita e rsync instalado. Confirmar na hospedagem se o recurso existe; caso contrário configurar SFTP/FTPS com solução própria, **sem FTP simples**.
3. Criar pasta de staging vazia e adicionar manualmente arquivo de proteção `.fluir-static-deploy` com o texto `fluir-static-site`.
4. Impedir indexação pública de homologação com autenticação (HTTP Basic ou equivalente) e meta `noindex`; `robots.txt` sozinho não protege conteúdo de homologação.
5. Configurar TLS/certificado e testar a URL. Não alterar o WordPress nem MX do domínio.

## GitHub: permissões e segredos

- Criar GitHub Environments: `staging`, `production`.
- Em `production`, configurar **required reviewers** se o plano/visibilidade suportar; caso a função não esteja disponível, manter controle por processo de revisão e execução manual.
- Definir em **Repository Variables**: `SITE_DEPLOY_ENABLED=true` somente após homologação e configuração da hospedagem.
- Definir **Secrets por ambiente**: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`.
- Definir **Variables por ambiente**: `DEPLOY_PATH`, `DEPLOY_PORT` (porta usual de SSH conforme provedor).
- Obter a chave pública do host por canal confiável; **não** aceitar cegamente saída de `ssh-keyscan` como validação.
- Nunca gravar senhas, chave privada ou host fingerprint diretamente em `.yml`/`.md`.

## Regras do script de deploy

1. Rejeitar variável ausente, caminho remoto inválido, `DEPLOY_PATH` apontando para `~`, `/`, `/home/<usuário>` sem subdiretório, paths com `..` e paths contendo espaços/caracteres de shell.
2. Exigir sentinela contendo `fluir-static-site` no destino; **não criá-la automaticamente**, pois é confirmação manual do diretório permitido.
3. Abortear se detectar `wp-config.php`, `wp-admin` ou `wp-content` **no diretório-alvo**.
4. Não usar `rsync --delete` na primeira fase. Um site pode manter algum arquivo órfão; remoção posterior somente com plano controlado e após WordPress ter sido retirado.
5. Respeitar host key, diretórios e escopo mínimo de credenciais.
6. Não publicar `_uploads` ou backups; publicar apenas os arquivos gerados do build em `dist/`.
7. Ao terminar, testar páginas `/`, `/projetos/`, `/transparencia/`, arquivos CSS/JS, busca Pagefind e documentos públicos.

## Comandos esperados no repositório

```bash
npm ci
npm run check
npm run build   # build Astro + índice Pagefind
npm run preview
```

**Exemplo de package.json (parte dos scripts):**

```json
{
  "scripts": {
    "dev": "astro dev",
    "check": "astro check && tsc --noEmit",
    "build": "astro build && pagefind --site dist",
    "preview": "astro preview"
  }
}
```

`npm run check` só funcionará após o Codex instalar e configurar as dependências compatíveis (incluindo `@astrojs/check`, TypeScript e tipos relevantes). Auditoria de acessibilidade e testes de navegação devem fazer parte das validações automatizadas e manuais.

## Se a hospedagem não liberar SSH

- Validar SFTP ou FTPS no cPanel.
- Criar script de sincronização com lista explícita de arquivos e sem exclusão geral.
- Não habilitar deploy até testar upload, permissão e integridade com diretório de staging.
- Evitar serviços de terceiros que exijam entregar credenciais persistentes sem avaliação de segurança.

## Checklist de corte

- [ ] Exportação WordPress e backup testados
- [ ] PDFs classificados e versões públicas aprovadas
- [ ] Search Pagefind validada em staging
- [ ] Testes de WCAG 2.2 AA realizados e pendências tratadas
- [ ] Rotas legadas/301 documentadas
- [ ] Credenciais de produção com escopo mínimo
- [ ] WordPress removido/desativado do docroot final mediante aprovação
- [ ] Arquivo sentinela criado manualmente no **destino correto**
- [ ] Execução manual de produção aprovada
- [ ] Plano de rollback disponível
