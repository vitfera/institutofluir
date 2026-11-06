#!/usr/bin/env python3
"""Reject a push containing any of the specifically audited original PDFs.

This is a guard against known files, not a general personal-data detector.
It checks reachable history, because replacing the working copy is insufficient.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

def restricted_history(repository, revision, catalog):
    if revision != 'HEAD' and not re.fullmatch(r'[a-f0-9]{40,64}',revision):
        raise ValueError('Revisão inválida.')
    def git(*args,input=None):
        return subprocess.check_output(['git','-C',str(repository),*args],input=input,stderr=subprocess.DEVNULL)
    commit=git('rev-parse','--verify',revision+'^{commit}').decode().strip()
    rows=json.loads(catalog.read_text())['arquivos']
    if not rows or any(not re.fullmatch(r'[a-f0-9]{64}',row.get('sha256_original','')) for row in rows):
        raise ValueError('Catálogo restrito vazio ou inválido.')
    blocked={row['sha256_original'] for row in rows}
    objects=git('rev-list','--objects',commit).decode().splitlines()
    ids='\n'.join({line.split(' ',1)[0] for line in objects})+'\n'
    types=git('cat-file','--batch-check=%(objectname) %(objecttype)',input=ids.encode()).decode().splitlines()
    matches=set()
    for line in types:
        oid,kind=line.split()
        if kind!='blob':continue
        if hashlib.sha256(git('cat-file','blob',oid)).hexdigest() in blocked:matches.add(oid)
    return len(matches)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--revision',default='HEAD')
    parser.add_argument('--repository',type=Path,default=Path(__file__).resolve().parent.parent)
    parser.add_argument('--catalog',type=Path)
    args=parser.parse_args()
    try:
        count=restricted_history(args.repository,args.revision,args.catalog or args.repository/'docs/migracao/originais-restritos.json')
    except (OSError,ValueError,KeyError,subprocess.SubprocessError):
        parser.exit(1,'Não foi possível verificar o histórico. Envio bloqueado.\n')
    if count:
        parser.exit(1,f'Envio bloqueado: {count} originais auditados ainda são alcançáveis no histórico Git. Consulte docs/VALIDACAO_LOCAL_FINAL.md antes do primeiro push. Nenhum identificador foi exibido.\n')
    print('Histórico conferido: nenhum dos originais restritos conhecidos está alcançável.')

if __name__=='__main__':main()
