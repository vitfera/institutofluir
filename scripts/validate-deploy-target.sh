#!/bin/sh
set -eu

destination=$1
[ -d "$destination" ] && [ ! -L "$destination" ] || { echo 'Destino ausente ou simbólico.' >&2; exit 1; }
physical=$(cd "$destination" && pwd -P)
[ "$physical" = "$destination" ] || { echo 'Destino atravessa link simbólico.' >&2; exit 1; }

sentinel=$destination/.fluir-static-deploy
[ -f "$sentinel" ] && [ ! -L "$sentinel" ] && [ "$(cat "$sentinel")" = 'fluir-static-site' ] || { echo 'Sentinela do Instituto Fluir ausente ou divergente.' >&2; exit 1; }
for name in wp-config.php wp-admin wp-content .git .conecta-static-site; do
  [ ! -e "$destination/$name" ] && [ ! -L "$destination/$name" ] || { echo 'Destino contém WordPress, um clone Git ou o site da Conecta.' >&2; exit 1; }
done

links=$(find "$destination" -type l -print) || { echo 'Não foi possível conferir o destino.' >&2; exit 1; }
[ -z "$links" ] || { echo 'Link simbólico dentro do destino.' >&2; exit 1; }
