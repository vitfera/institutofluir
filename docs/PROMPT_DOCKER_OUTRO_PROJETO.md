# Preparar este projeto para Docker Compose

Implemente e valide a execução deste projeto em Docker, seguindo as instruções abaixo.

## Ambiente

- Servidor Ubuntu Server em uma VM no Proxmox, sobre um Xeon.
- A VM expõe `QEMU Virtual CPU version 2.5+`, sem AVX/AVX2.
- IP do servidor: `192.168.3.85`.
- Porta externa desejada: `3019`, configurável por `APP_PORT`.
- A porta `3018` já é usada por outra aplicação; verifique também a disponibilidade de `3019`.
- Domínio de homologação: `<PREENCHER_DOMINIO>`.
- Acesso externo por Cloudflare Tunnel, com HTTPS atendido pelo Cloudflare.

## Implementação

1. Leia `AGENTS.md`, README, documentação, scripts, configurações e lockfile antes de alterar arquivos. Identifique o framework, a versão de runtime e o modo de execução adequado. Preserve a arquitetura e o gerenciador de pacotes existentes.

2. Crie ou ajuste `Dockerfile`, `compose.yaml` e `.dockerignore`. Fixe uma versão de runtime compatível e use instalação reproduzível pelo lockfile, como `npm ci` quando houver `package-lock.json`. Execute a aplicação com usuário sem privilégios de root.

3. Publique a porta com valor padrão configurável, por exemplo `${APP_PORT:-3019}`. Dentro do contêiner, o servidor deve escutar em `0.0.0.0`. Evite duplicar argumentos de host e porta já presentes nos scripts. Adicione healthcheck HTTP e valide a resposta da aplicação.

4. Este ambiente serve à validação e homologação. Preserve as funcionalidades e o conteúdo previstos nesse modo. Se houver revisão de rascunhos dependente do modo de desenvolvimento, mantenha esse fluxo e documente a necessidade de acesso restrito. Se o projeto for estático, preserve também a geração do artefato estático para publicação definitiva.

5. Limite o contexto de build e as cópias aos arquivos necessários, incluindo assets e scripts usados pelo build. Exclua backups, exportações brutas, Git, credenciais, `.env`, dependências do host e arquivos privados. Monte somente os diretórios necessários; prefira leitura quando a aplicação não precisar alterá-los.

6. Se usar Pagefind, considere a compatibilidade com a CPU da VM. Nesse ambiente, o binário Linux x64 do Pagefind 1.6.0 falhou com `SIGILL`; o 1.5.2 executou e gerou o índice em uma CPU emulada sem AVX/AVX2. Use uma versão validada para essa CPU e fixe-a no manifesto e no lockfile. Confira também a interface de busca. Se o processo falhar, registre erro de execução, sinal e código de saída, mantendo o build como falha até resolver a causa.

7. Prepare o domínio de homologação para Cloudflare Tunnel com origem HTTP em `http://192.168.3.85:3019`, ajustando a porta se necessário. Libere o hostname exato na configuração do framework, quando exigido. Preserve canonical, sitemap e URL institucional. Se o modo escolhido usar HMR/WebSocket, valide seu funcionamento pelo túnel. O endereço de origem precisa ser alcançável pelo conector; `localhost` dentro de outro contêiner aponta para aquele próprio contêiner.

8. Teste build, inicialização, healthcheck, porta externa, navegação e os recursos existentes, especialmente busca, imagens e documentos. Diferencie o que foi validado localmente do que depende de execução no servidor. Se uma etapa falhar, investigue a causa antes de trocar dependências ou configurações.

9. Documente em `docs/` os comandos de operação, atualização e diagnóstico. Faça commits locais por etapa. Configurações externas de túnel, DNS e publicação devem ser tratadas em uma etapa própria, com autorização.

## Entrega

Entregue os arquivos implementados, os resultados efetivos dos testes e os comandos para subir, consultar logs e parar a aplicação. Use como fluxo esperado:

```bash
docker compose up --build -d --wait
docker compose ps
docker compose logs -f app
docker compose down
```

Adapte o nome `app` se o projeto usar outro serviço. Para capturar uma falha de build:

```bash
docker compose --progress plain build app > /tmp/app-build.log 2>&1
tail -n 150 /tmp/app-build.log
```
