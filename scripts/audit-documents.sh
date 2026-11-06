#!/usr/bin/env bash
set -euo pipefail

# macOS offline audit: emits JSON diagnostics, never extracted/OCR text.
script_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
project_root="$(cd -- "$script_root/.." && pwd)"
run_root="$(mktemp -d "${TMPDIR:-/private/tmp}/fluir-document-audit.XXXXXX")"
cleanup() {
  rm -f -- "$run_root/audit-documents"
  rmdir -- "$run_root" 2>/dev/null || true
}
trap cleanup EXIT

/usr/bin/swiftc -module-cache-path "${TMPDIR:-/private/tmp}/fluir-document-module-cache" \
  "$script_root/audit-documents.swift" -o "$run_root/audit-documents"
if [[ "$#" -eq 0 ]]; then
  "$run_root/audit-documents" "$project_root/src/assets/documentos"
else
  "$run_root/audit-documents" "$@"
fi
