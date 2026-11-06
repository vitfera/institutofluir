#!/usr/bin/env python3
"""Future HTTPS smoke checks. No request is made by the local preparation flow."""
import base64
from html.parser import HTMLParser
import os
import sys
from urllib.error import HTTPError,URLError
from urllib.parse import urljoin,urlsplit
from urllib.request import Request,HTTPRedirectHandler,build_opener


class StrictRedirects(HTTPRedirectHandler):
    def __init__(self,base):
        super().__init__()
        self.origin=urlsplit(base).netloc

    def redirect_request(self,request,fp,code,msg,headers,newurl):
        destination=urlsplit(newurl)
        # Check before urllib creates the follow-up request: Basic credentials
        # must never be forwarded to another origin or downgraded to HTTP.
        if destination.scheme!='https' or destination.netloc!=self.origin:
            raise ValueError('Redirect fora da origem HTTPS permitida.')
        return super().redirect_request(request,fp,code,msg,headers,newurl)


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths=set()

    def handle_starttag(self,tag,attrs):
        fields=dict(attrs)
        value=fields.get('src') if tag in {'script','img'} else fields.get('href') if tag in {'a','link'} else None
        if value and value.startswith('/') and not value.startswith('//') and urlsplit(value).path.endswith(('.css','.js','.webp','.png','.jpg','.jpeg','.avif','.svg','.pdf')):
            self.paths.add(urlsplit(value).path)


def main():
    base=os.environ.get('DEPLOY_URL','').rstrip('/')+'/'
    url=urlsplit(base)
    if url.scheme!='https' or not url.hostname or url.username or url.password or url.path!='/':
        raise ValueError('URL HTTPS inválida.')
    headers={'User-Agent':'InstitutoFluir-DeployCheck/1.0'}
    username=os.environ.get('DEPLOY_HTTP_USER','')
    password=os.environ.get('DEPLOY_HTTP_PASSWORD','')
    if bool(username)!=bool(password):raise ValueError('Autenticação HTTP incompleta.')
    if username:
        headers['Authorization']='Basic '+base64.b64encode(f'{username}:{password}'.encode()).decode('ascii')
    checked=set()
    asset_paths=set()
    for path in ['/','/projetos/','/transparencia/','/pagefind/pagefind.js']:
        data=fetch(base,path,headers)
        if path.endswith('/'):
            parser=Assets()
            parser.feed(data.decode('utf-8'))
            asset_paths.update(parser.paths)
        checked.add(path)
    for path in sorted(asset_paths):
        if path in checked:continue
        data=fetch(base,path,headers)
        if path.endswith('.pdf') and not data.startswith(b'%PDF-'):raise ValueError('Resposta do PDF inválida.')
        checked.add(path)
    print(f'HTTPS conferido: {len(checked)} páginas e recursos locais.')


def fetch(base,path,headers):
    target=urljoin(base,path)
    if urlsplit(target).netloc!=urlsplit(base).netloc:raise ValueError('Recurso fora da origem.')
    opener=build_opener(StrictRedirects(base))
    with opener.open(Request(target,headers=headers),timeout=30) as response:
        if response.status!=200 or urlsplit(response.url).netloc!=urlsplit(base).netloc:
            raise ValueError('Status ou origem da resposta inválidos.')
        data=response.read(25*1024*1024+1)
        if not data or len(data)>25*1024*1024:raise ValueError('Resposta vazia ou excessiva.')
        mime=response.headers.get('Content-Type','').split(';',1)[0].lower()
        if path.endswith('.js') and mime not in {'text/javascript','application/javascript'}:
            raise ValueError('JavaScript não entregue com o tipo esperado.')
        if path.endswith('.css') and mime!='text/css':raise ValueError('CSS não entregue com o tipo esperado.')
        if path.endswith('.pdf') and (mime!='application/pdf' or not data.startswith(b'%PDF-')):
            raise ValueError('PDF não entregue com o tipo esperado.')
        if path.endswith('/') and mime!='text/html':raise ValueError('Página HTML não entregue com o tipo esperado.')
        return data


if __name__=='__main__':
    try:main()
    except (OSError,UnicodeError,ValueError,HTTPError,URLError):
        print('Verificação HTTPS falhou; não foi confirmado sucesso de publicação.',file=sys.stderr)
        sys.exit(1)
