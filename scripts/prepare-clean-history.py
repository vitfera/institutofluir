#!/usr/bin/env python3
"""Prepare a separate sanitized Git history; never updates the source repository.

Only the exact audited original blobs are replaced, using the current consultation
copies. The final tree, commit messages, identities and dates must remain equal.
Applying the prepared history is a separate, backed-up local Git operation.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

def prepare(repository):
    repository=repository.resolve()
    def git(*args,cwd=repository):
        return subprocess.check_output(['git','-C',str(cwd),*args],stderr=subprocess.DEVNULL)
    if git('status','--porcelain'):raise ValueError('O checkout precisa estar limpo.')
    branch=git('symbolic-ref','--quiet','HEAD').decode().strip()
    if not branch.startswith('refs/heads/'):raise ValueError('HEAD não está numa branch local.')
    head=git('rev-parse','HEAD').decode().strip()
    rows=json.loads((repository/'docs/migracao/originais-restritos.json').read_text())['arquivos']
    replacements={}
    for row in rows:
        path=row['arquivo']
        if not re.fullmatch(r'src/assets/documentos/[a-z0-9-]+\.pdf',path):raise ValueError('Caminho de cópia inválido.')
        current=repository
        for part in Path(path).parts:
            current/=part
            if current.is_symlink():raise ValueError('Cópia não pode atravessar link simbólico.')
        data=git('show',head+':'+path)
        if data!=current.read_bytes():raise ValueError('Cópia local difere do HEAD registrado.')
        if not data.startswith(b'%PDF-') or hashlib.sha256(data).hexdigest()==row['sha256_original']:
            raise ValueError('Cópia de consulta ausente ou ainda igual ao original restrito.')
        replacements[row['sha256_original']]=data
    output=Path(tempfile.mkdtemp(prefix='fluir-clean-history-'))/'repository.git'
    subprocess.run(['git','init','--bare','--quiet',str(output)],check=True)
    exporter=subprocess.Popen(['git','-C',str(repository),'fast-export',branch],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    importer=subprocess.Popen(['git','-C',str(output),'fast-import','--quiet'],stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
    changed=0;blob=False
    try:
        while True:
            line=exporter.stdout.readline()
            if not line:break
            if line==b'blob\n':blob=True
            if line.startswith(b'data '):
                size=int(line.split()[1]);data=exporter.stdout.read(size)
                if len(data)!=size:raise ValueError('Exportação incompleta.')
                replacement=replacements.get(hashlib.sha256(data).hexdigest()) if blob else None
                if replacement is not None:data=replacement;changed+=1
                importer.stdin.write(b'data '+str(len(data)).encode()+b'\n'+data)
                blob=False
            else:importer.stdin.write(line)
        importer.stdin.close()
        if exporter.wait()!=0 or importer.wait()!=0:raise ValueError('Falha na preparação do histórico.')
    finally:
        for process in [exporter,importer]:
            if process.poll() is None:process.terminate();process.wait()
        exporter.stdout.close()
        if not importer.stdin.closed:
            try:importer.stdin.close()
            except BrokenPipeError:pass
    git('symbolic-ref','HEAD',branch,cwd=output)
    new_head=git('rev-parse',branch,cwd=output).decode().strip()
    tree=git('rev-parse',head+'^{tree}').decode().strip()
    if git('rev-parse',new_head+'^{tree}',cwd=output).decode().strip()!=tree:raise ValueError('Árvore final divergente.')
    format='--format=%an%x00%ae%x00%aI%x00%cn%x00%ce%x00%cI%x00%B%x00'
    if git('log',format,head)!=git('log',format,new_head,cwd=output):raise ValueError('Metadados de commits divergentes.')
    if git('rev-parse','HEAD').decode().strip()!=head or git('status','--porcelain'):raise ValueError('Origem mudou durante a preparação.')
    result={'sourceHead':head,'cleanHead':new_head,'branch':branch,'tree':tree,'commits':int(git('rev-list','--count',head)),'replacedOriginalBlobs':changed,'preparedRepository':str(output),'sourceModified':False}
    (output.parent/'report.json').write_text(json.dumps(result,indent=2)+'\n')
    return result

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repository',type=Path,default=Path(__file__).resolve().parent.parent)
    args=parser.parse_args()
    print(json.dumps(prepare(args.repository),ensure_ascii=False))
