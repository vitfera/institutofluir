#!/usr/bin/env bash
# Future opt-in static deployment; no remote deletion or automatic sentinel.
set -euo pipefail
umask 077

fail() { printf '%s\n' "$1" >&2; exit 1; }
[[ "${SITE_DEPLOY_ENABLED:-}" == true ]] || fail 'Deploy desabilitado.'
environment=${DEPLOY_ENVIRONMENT:-}
[[ "$environment" == staging || "$environment" == production ]] || fail 'Ambiente inválido.'
for name in DEPLOY_HOST DEPLOY_USER DEPLOY_PATH DEPLOY_URL DEPLOY_SSH_KEY DEPLOY_KNOWN_HOSTS; do
  [[ -n "${!name:-}" ]] || fail 'Configuração obrigatória ausente.'
done
if [[ "$environment" == production ]]; then
  [[ "${PRODUCTION_CUTOVER_APPROVED:-}" == true ]] || fail 'Corte de produção não aprovado.'
  [[ "${DEPLOY_APPROVAL_REF:-}" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]+$ ]] || fail 'Referência da aprovação ausente ou inválida.'
fi
[[ "$DEPLOY_HOST" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$ ]] || fail 'Host inválido.'
[[ "$DEPLOY_USER" =~ ^[A-Za-z_][A-Za-z0-9_-]*$ ]] || fail 'Usuário inválido.'
port=${DEPLOY_PORT:-22}
[[ "$port" =~ ^[0-9]{1,5}$ ]] && (( 10#$port >= 1 && 10#$port <= 65535 )) || fail 'Porta inválida.'
port=$((10#$port))
[[ "$DEPLOY_PATH" =~ ^/[A-Za-z0-9_-]+(/[A-Za-z0-9_.-]+){2,}$ ]] || fail 'Destino inválido ou amplo demais.'
case "$DEPLOY_PATH/" in *'/../'*|*'/./'*|*'//'*) fail 'Destino com travessia ou normalização ambígua.';; esac

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
project_dir=$(cd -- "$script_dir/.." && pwd -P)
python3 "$script_dir/validate-deploy-artifact.py" "$environment" --deploy-url "$DEPLOY_URL"
for command in ssh ssh-keygen rsync; do command -v "$command" >/dev/null || fail 'Ferramenta de transporte indisponível.'; done

task_dir=$(mktemp -d "${TMPDIR:-/tmp}/fluir-static-deploy.XXXXXX")
key_file=$task_dir/key
hosts_file=$task_dir/known_hosts
cleanup() { rm -f -- "$key_file" "$hosts_file"; rmdir -- "$task_dir" 2>/dev/null || true; }
trap cleanup EXIT
trap 'exit 130' INT TERM HUP
printf '%s\n' "$DEPLOY_SSH_KEY" > "$key_file"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$hosts_file"
ssh-keygen -y -P '' -f "$key_file" >/dev/null 2>&1 || fail 'Chave privada inválida ou protegida por senha.'
lookup=$DEPLOY_HOST
[[ "$port" == 22 ]] || lookup="[$DEPLOY_HOST]:$port"
ssh-keygen -F "$lookup" -f "$hosts_file" >/dev/null 2>&1 || fail 'Host não consta nas chaves previamente verificadas.'
ssh_options=(-F /dev/null -p "$port" -i "$key_file" -o BatchMode=yes -o StrictHostKeyChecking=yes
  -o "UserKnownHostsFile=$hosts_file" -o GlobalKnownHostsFile=/dev/null
  -o IdentitiesOnly=yes -o IdentityAgent=none -o ForwardAgent=no
  -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no -o ConnectTimeout=15 -o LogLevel=ERROR)

# SSH joins its command arguments in a shell. All destination components were
# restricted above; the script itself travels on stdin, without interpolation.
ssh "${ssh_options[@]}" "$DEPLOY_USER@$DEPLOY_HOST" /bin/sh -s -- "$DEPLOY_PATH" <<'REMOTE'
set -eu
destination=$1
[ -d "$destination" ] && [ ! -L "$destination" ] || { echo 'Destino remoto ausente ou simbólico.' >&2; exit 1; }
physical=$(cd "$destination" && pwd -P)
[ "$physical" = "$destination" ] || { echo 'Destino remoto atravessa link simbólico.' >&2; exit 1; }
sentinel=$destination/.fluir-static-deploy
[ -f "$sentinel" ] && [ ! -L "$sentinel" ] && [ "$(cat "$sentinel")" = 'fluir-static-site' ] || { echo 'Sentinela remota ausente ou divergente.' >&2; exit 1; }
for name in wp-config.php wp-admin wp-content; do
  [ ! -e "$destination/$name" ] && [ ! -L "$destination/$name" ] || { echo 'WordPress detectado no destino; envio interrompido.' >&2; exit 1; }
done
links=$(find "$destination" -type l -print) || { echo 'Não foi possível conferir o destino remoto.' >&2; exit 1; }
[ -z "$links" ] || { echo 'Link simbólico dentro do destino remoto.' >&2; exit 1; }
REMOTE

printf -v ssh_command '%q ' ssh "${ssh_options[@]}"
rsync_options=(--archive --compress --delay-updates --safe-links --exclude=/.fluir-static-deploy)
# Preserve the provider's HTTP Basic rules on staging. Production .htaccess is
# transferred only from the reviewed static artifact after cutover approval.
[[ "$environment" != staging ]] || rsync_options+=(--exclude=/.htaccess)
rsync "${rsync_options[@]}" -e "$ssh_command" -- "$project_dir/dist/" "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
python3 "$script_dir/smoke-deploy.py"
printf '%s\n' 'Deploy estático concluído e verificação HTTPS aprovada.'
