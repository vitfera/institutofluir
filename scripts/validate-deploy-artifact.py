#!/usr/bin/env python3
"""Validate only the project's static dist tree before a future transfer."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ALLOWED = {'.html','.css','.js','.mjs','.json','.xml','.txt','.png','.jpg','.jpeg',
           '.webp','.avif','.svg','.ico','.pdf','.woff','.woff2','.map','.pf_meta',
           '.pf_index','.pf_filter','.pf_fragment','.pagefind','.webmanifest'}
REQUIRED = ['index.html','projetos/index.html','transparencia/index.html',
            'robots.txt','pagefind/pagefind.js','pagefind/pagefind-component-ui.js',
            'pagefind/pagefind-component-ui.css']


class RobotsParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.policies=[]

    def handle_starttag(self,tag,attrs):
        fields=dict(attrs)
        if tag=='meta' and fields.get('name','').lower()=='robots':
            self.policies.append({value.strip().lower() for value in fields.get('content','').split(',')})


def validate_url(value):
    url=urlsplit(value)
    if url.scheme!='https' or not url.hostname or url.username or url.password or url.query or url.fragment or url.path not in {'','/'}:
        raise ValueError('DEPLOY_URL deve ser a origem HTTPS sem credenciais ou subdiretório.')
    if any(ord(character)<33 for character in value):raise ValueError('URL inválida.')
    if url.port is not None and not 1<=url.port<=65535:raise ValueError('Porta HTTPS inválida.')


def validate(root,environment):
    dist=root/'dist'
    if not dist.is_dir() or dist.is_symlink():raise ValueError('dist ausente ou simbólico.')
    paths=[]
    for path in dist.rglob('*'):
        relative=path.relative_to(dist)
        if path.is_symlink():raise ValueError('Link simbólico no artefato.')
        if any(part.startswith('.') for part in relative.parts) and str(relative)!='.htaccess':
            raise ValueError('Arquivo oculto não permitido no artefato.')
        if any(part.lower() in {'public_html','wp-content','wp-admin','formidable','backups','src','node_modules'} for part in relative.parts):
            raise ValueError('Acervo bruto no artefato.')
        if path.is_dir():continue
        if not path.is_file() or (path.suffix.lower() not in ALLOWED and str(relative)!='.htaccess'):
            raise ValueError('Formato não permitido no artefato.')
        if path.name.lower() in {'wp-config.php','.fluir-static-deploy'}:raise ValueError('Arquivo de servidor no artefato.')
        if path.suffix.lower()=='.html' and environment=='staging':
            parser=RobotsParser()
            parser.feed(path.read_text(encoding='utf-8'))
            if not parser.policies or not all({'noindex','nofollow'}<=policy for policy in parser.policies):
                raise ValueError('HTML indexável em artefato de staging.')
        paths.append(path)
    for name in REQUIRED:
        path=dist/name
        if not path.is_file() or not path.stat().st_size:raise ValueError('Arquivo obrigatório do build ausente.')
    if environment=='production':
        for name in ['index.html','projetos/index.html','transparencia/index.html']:
            parser=RobotsParser()
            parser.feed((dist/name).read_text(encoding='utf-8'))
            if not parser.policies or not all({'index','follow'}<=policy for policy in parser.policies):
                raise ValueError('Página pública com política de indexação divergente em produção.')
    robots=(dist/'robots.txt').read_text(encoding='utf-8')
    if environment=='staging' and 'Disallow: /' not in robots:raise ValueError('robots de staging não bloqueia indexação.')
    if environment=='production' and ('Allow: /' not in robots or 'Disallow: /' in robots):
        raise ValueError('Artefato de produção não corresponde à política de produção.')
    return len(paths)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('environment',choices=['staging','production'])
    parser.add_argument('--deploy-url')
    args=parser.parse_args()
    try:
        if args.deploy_url:validate_url(args.deploy_url)
        count=validate(Path(__file__).resolve().parent.parent,args.environment)
    except (OSError,UnicodeError,ValueError):
        parser.exit(1,'Artefato ou configuração de deploy rejeitado; confira dist, política de indexação e URL.\n')
    print(f'Artefato de {args.environment} conferido: {count} arquivos estáticos.')


if __name__=='__main__':main()
