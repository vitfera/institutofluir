#!/usr/bin/env python3
"""Consolidate legacy URLs and prepare reviewed Apache rules, offline only."""
from __future__ import annotations
import argparse
from collections import Counter, defaultdict
import csv
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import quote, unquote, urlsplit, urlunsplit

ORIGIN='https://institutofluir.org.br'
HOSTS={'institutofluir.org.br','www.institutofluir.org.br'}
FORM_PATHS={'/projeto-raias-do-amanha/','/festival-das-minas-2026/'}
PROJECT_PATHS={'/projetos/raias-do-amanha/','/projetos/festival-das-minas/'}
COLUMNS=['url_antiga','tipo','titulo','novo_slug','url_nova','manter_igual','redirecionamento','status_http','observacoes','revisao','evidencia']
MARKER='# Instituto Fluir: arquivo de revisão local; não instalado automaticamente.'

def safe_path(value: str, fragment=False) -> str:
    if not value or any(ord(c)<32 for c in value) or '\\' in value or '"' in value or "'" in value:
        raise ValueError('URL contém caracteres não permitidos.')
    parsed=urlsplit(value)
    if parsed.scheme or parsed.netloc:
        if parsed.scheme not in {'http','https'} or parsed.hostname not in HOSTS or parsed.username or parsed.password or parsed.port:
            raise ValueError('Somente o domínio institucional é permitido.')
    if parsed.query or (parsed.fragment and not fragment):raise ValueError('Query ou fragmento não permitido nesta URL.')
    path=parsed.path
    if not path.startswith('/') or path.startswith('//') or re.search(r'%(?![0-9A-Fa-f]{2})',path):
        raise ValueError('Caminho de URL inválido.')
    decoded=path
    for _ in range(3):
        decoded=unquote(decoded)
        if any(c in decoded for c in ['\\','"',"'",'\n','\r','\x00','?','#']) or any(ord(c)<32 for c in decoded) or '..' in decoded.split('/') or decoded.startswith('//'):
            raise ValueError('Travessia ou caracteres inseguros na URL.')
    if '%' in decoded:raise ValueError('Codificação ambígua no caminho.')
    normalized=quote(decoded,safe='/-._~')
    if parsed.fragment:
        if not re.fullmatch(r'[a-zA-Z0-9_-]+',parsed.fragment):raise ValueError('Fragmento inválido.')
        normalized+='#'+parsed.fragment
    return normalized

def canonical(value: str, strip_fragment=True) -> str:
    parsed=urlsplit(value)
    without_fragment=urlunsplit((parsed.scheme,parsed.netloc,parsed.path,parsed.query,'' if strip_fragment else parsed.fragment))
    return ORIGIN+safe_path(without_fragment,fragment=not strip_fragment)

def scalars(file: Path) -> dict:
    source=file.read_text(encoding='utf-8')
    if not source.startswith('---\n'):raise ValueError('Markdown sem frontmatter.')
    front=source[4:].split('\n---',1)[0]
    values={}
    for line in front.splitlines():
        match=re.match(r'^([A-Za-z][\w]*):\s*(.*?)\s*$',line)
        if not match:continue
        key,value=match.groups()
        try:values[key]=json.loads(value)
        except json.JSONDecodeError:values[key]=value.strip("'\"")
    return values

def content_entries(root: Path):
    for collection in ['paginas','noticias','documentos','projetos','faq','parcerias']:
        folder=root/'src/content'/collection
        if not folder.exists():continue
        for file in sorted(folder.rglob('*.md')):
            yield collection,file.relative_to(folder).with_suffix('').as_posix(),scalars(file),file

def target_routes(root: Path) -> dict[str,bool]:
    result={}
    for collection,slug,data,_ in content_entries(root):
        draft=data.get('draft',True) is not False
        if collection=='noticias' and data.get('editorialType','noticia')!='noticia':draft=True
        if collection=='paginas':route=data.get('route')
        elif collection=='faq':route=f'/faq/#{slug}'
        elif collection=='parcerias':route=f'/transparencia/parcerias/{slug}/'
        else:route=f'/{collection}/{slug}/'
        if route:result[route]=draft
        if collection=='documentos':
            pending=draft or not data.get('approved',False)
            result[f'/documentos-publicos/{slug}.pdf']=pending
            if data.get('file'):result[safe_path(data['file'])]=pending
    return result

def checked_artifact(root: Path, path: str) -> Path:
    raw,_,fragment=path.partition('#')
    base=root/'dist'
    target=base/raw.lstrip('/')
    if target.is_dir():target/= 'index.html'
    elif not target.is_file() and not Path(raw).suffix:target/= 'index.html'
    current=base
    if base.is_symlink():raise ValueError('dist é link simbólico.')
    for part in target.relative_to(base).parts:
        current/=part
        if current.is_symlink():raise ValueError('Destino com link simbólico.')
    if not target.is_file():raise ValueError('Destino ausente no artefato dist.')
    if target.suffix.lower() not in {'.html','.pdf','.webp','.png','.jpg','.jpeg','.avif','.svg'}:raise ValueError('Tipo de destino não permitido.')
    if fragment and not re.search(r'\bid=["\x27]'+re.escape(fragment)+r'["\x27]',target.read_text(encoding='utf-8')):
        raise ValueError('Âncora de destino ausente no HTML.')
    return target

def validate_redirects(rows: list[dict], root: Path, inventory=None) -> list[tuple[str,str]]:
    redirects=[];sources=set();routes=target_routes(root)
    known={safe_path(row['url_antiga']):safe_path(row['url_nova'],fragment=True) for row in inventory or [] if row.get('url_nova') and row.get('tipo')!='externo'} if inventory is not None else None
    for row in rows:
        if row.get('aprovado','').lower() not in {'sim','true'}:continue
        if not row.get('aprovado_por','').strip():raise ValueError('Aprovação exige responsável.')
        try:date.fromisoformat(row.get('aprovado_em',''))
        except ValueError as error:raise ValueError('Aprovação exige data ISO válida.') from error
        source=safe_path(row['url_antiga']);target=safe_path(row['url_nova'],fragment=True)
        source_key=source.rstrip('/') or '/'
        if source in FORM_PATHS or source.rstrip('/')+'/' in FORM_PATHS:raise ValueError('URL de formulário retida para homologação própria.')
        if source.rstrip('/')+'/' in PROJECT_PATHS and target.split('#')[0].rstrip('/')+'/'!=source.rstrip('/')+'/':raise ValueError('URL de projeto deve ser preservada.')
        if source_key in sources:raise ValueError('Origem duplicada nas regras aprovadas.')
        sources.add(source_key)
        if source_key==(target.split('#')[0].rstrip('/') or '/'):raise ValueError('Redirecionamento para a própria origem.')
        if known is not None and known.get(source)!=target:raise ValueError('Origem/destino não correspondem ao inventário revisado.')
        if routes.get(target,False) or routes.get(target.split('#')[0],False):raise ValueError('Destino em rascunho não pode receber redirect.')
        checked_artifact(root,target)
        redirects.append((source,target))
    graph={source.rstrip('/') or '/':target.split('#')[0].rstrip('/') or '/' for source,target in redirects}
    for source in graph:
        seen=set();current=source
        while current in graph:
            if current in seen:raise ValueError('Ciclo de redirecionamentos detectado.')
            seen.add(current);current=graph[current]
    return redirects

def render_htaccess(redirects: list[tuple[str,str]]) -> str:
    lines=[MARKER,'# Copiar somente após validar staging, equivalência e corte autorizado.','Options -Indexes','ErrorDocument 404 /404.html','<IfModule mod_rewrite.c>','  RewriteEngine On']
    for source,target in redirects:
        pattern=re.escape(unquote(source).strip('/'))
        lines.append(f'  RewriteRule "^{pattern}/?$" "{target}" [R=301,L,NE]')
    return '\n'.join(lines+['</IfModule>',''])

def write_review_file(root: Path, target: Path, text: str) -> None:
    root=root.absolute();target=target.absolute();allowed=root/'.cache/migracao'
    try:relative=target.relative_to(allowed)
    except ValueError as error:raise ValueError('Saída permitida somente em .cache/migracao/.') from error
    if '..' in relative.parts:raise ValueError('Travessia no destino de revisão.')
    current=root
    for part in target.relative_to(root).parts:
        current/=part
        if current.is_symlink():raise ValueError('Link simbólico na saída de revisão.')
    if target.exists() and not target.read_text(encoding='utf-8').startswith(MARKER):raise ValueError('Saída já contém arquivo não gerado por esta ferramenta.')
    target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text,encoding='utf-8')

def consolidate(candidates: list[dict], root: Path) -> list[dict]:
    groups=defaultdict(list)
    for candidate in candidates:
        raw=candidate.get('url_antiga','')
        if not raw:continue
        host=urlsplit(raw).hostname
        if host not in HOSTS:
            candidate={**candidate,'tipo':'externo','url_nova':''}
            key=raw
        else:
            try:key=canonical(raw)
            except ValueError:continue
        groups[key].append(candidate)
    rows=[]
    for source,options in sorted(groups.items()):
        path=urlsplit(source).path
        preserved=next((option for option in options if path.rstrip('/')+'/' in PROJECT_PATHS and option.get('url_nova') and urlsplit(option['url_nova']).path.rstrip('/')+'/'==path.rstrip('/')+'/'),None)
        # Collection-backed destinations take precedence over screenshot proposals.
        best=preserved or sorted(options,key=lambda option:(option.get('origem')!='colecao',not bool(option.get('url_nova'))))[0]
        target=best.get('url_nova','');kind=best.get('tipo','pagina');notes=[]
        if kind!='externo' and target:target=canonical(target,strip_fragment=False)
        alternatives={option.get('url_nova') for option in options if option.get('url_nova')}
        if len(alternatives)>1:notes.append('Conflito de destinos registrado: '+', '.join(sorted(alternatives))+'. Prevalece a rota canônica da coleção, sem ativação automática.')
        same=bool(target and (urlsplit(target).path.rstrip('/') or '/')==(path.rstrip('/') or '/') and not urlsplit(target).fragment)
        if kind=='externo':status='fora-do-escopo';notes.append('Link externo; não criar regra local.')
        elif path.rstrip('/')+'/' in FORM_PATHS:status='retido-formulario';notes.append('Homologar finalidade e preservar fluxo de inscrição antes de qualquer mudança.')
        elif preserved:status='preservar-projeto';notes.append('URL do projeto permanece; proposta de redirecionar para notícia foi descartada.')
        elif best.get('draft',False):
            if kind=='pagina':status='aguardando-revisao-editorial';notes.append('Material institucional importado está em revisão; a existência de uma rota neutra não comprova equivalência do conteúdo.')
            else:status='aguardando-publicacao';notes.append('Destino editorial em rascunho; proibido gerar 301 enquanto pendente.')
        elif path=='/noticias/page/2/':status='preservar-paginacao';target=ORIGIN+path;same=True;notes.append('Paginação própria implementada; só haverá página2 no build com volume publicado suficiente.')
        elif same:status='preservar-url'
        elif target:status='validar-equivalencia';notes.append('Exige validação editorial, aprovação registrada e destino publicado no artefato.')
        else:
            status='destino-pendente'
            if kind=='arquivo_data':notes.append('Arquivo mensal legado: validar necessidade de filtro mensal ou página equivalente; filtro anual sozinho não preserva o mesmo recorte.')
            elif kind=='arquivo_categoria':notes.append('Arquivo de categoria: conferir categoria original e resultado do filtro correspondente antes de propor substituição.')
            elif kind=='arquivo_autor':notes.append('Arquivo de autoria: confirmar responsabilidade editorial e tratamento desse acervo; não atribuir autoria por conta de usuário técnico.')
            else:notes.append('Definir destino equivalente; não apontar automaticamente para página genérica.')
        http='não consultado'
        if target:
            try:checked_artifact(root,safe_path(target,fragment=True));http='arquivo presente no build local'
            except (OSError,ValueError):http='ausente no build local'
        rows.append(dict(zip(COLUMNS,[source,kind,best.get('titulo',''),urlsplit(target).path.rstrip('/').split('/')[-1] if target else '',target,'sim' if same else 'nao','não' if same or not target else '301 condicionado',http,' '.join(notes),status,'; '.join(sorted({option.get('evidencia',option.get('origem','')) for option in options}))])))
    return rows

def read_csv(path: Path) -> list[dict]:
    if not path.exists():return []
    with path.open(encoding='utf-8-sig',newline='') as file:return list(csv.DictReader(file))

def collect_candidates(root: Path) -> list[dict]:
    result=[]
    page_map={'importado-nossa-historia':'/institucional/historia/','importado-nossa-cultura':'/institucional/cultura/','importado-nosso-time':'/institucional/equipe/','importado-institucional':'/institucional/'}
    for collection,slug,data,file in content_entries(root):
        source=data.get('sourceUrl')
        if not source:continue
        if collection=='paginas':target=data.get('route') or page_map.get(slug,'')
        elif collection=='faq':target=f'/faq/#{slug}'
        elif collection=='parcerias':target=f'/transparencia/parcerias/{slug}/'
        elif collection=='noticias' and data.get('editorialType')=='projeto':
            ids=data.get('relatedProjects',[])
            target=f'/projetos/{ids[0]}/' if len(ids)==1 else ''
        elif collection=='noticias' and data.get('editorialType')=='edital':
            ids=data.get('publicDocumentIds',[])
            target=f'/documentos/{ids[0]}/' if len(ids)==1 else ''
        else:target=f'/{collection}/{slug}/'
        kind=data.get('editorialType','noticia') if collection=='noticias' else collection.rstrip('s')
        result.append({'url_antiga':source,'url_nova':ORIGIN+target if target else '', 'titulo':data.get('title',''),'tipo':kind,'draft':data.get('draft',True) is not False,'origem':'colecao','evidencia':str(file.relative_to(root))})
    for row in read_csv(root/'docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv'):
        result.append({'url_antiga':row['url_antiga'],'url_nova':row['url_futura_proposta'],'titulo':'','tipo':'pagina','origem':'proposta','evidencia':'docs/11_REDIRECIONAMENTOS_PRIORITARIOS.csv'})
    for row in read_csv(root/'docs/10_URLS_EXTRAIDAS_CAPTURAS.csv'):
        raw=row['url_original_decodificada'];target=''
        if urlsplit(raw).hostname in HOSTS:
            normalized=urlsplit(raw).path.rstrip('/')+'/'
            if normalized in {'/','/noticias/','/institucional/','/faq/','/projetos/','/contato/','/transparencia/'}:target=ORIGIN+normalized
        result.append({'url_antiga':raw,'url_nova':target,'titulo':'','tipo':row['tipo'],'origem':'captura','evidencia':'docs/10_URLS_EXTRAIDAS_CAPTURAS.csv'})
    seen=set()
    for row in read_csv(root/'docs/migracao/arquivos-versionados.csv'):
        if row['url_origem'] in seen:continue
        seen.add(row['url_origem'])
        source=row['url_origem']
        if row['tipo']=='imagem':target=f'/imagens/noticias/{Path(row["destino"]).name}'
        else:
            origin=row['origem'].split('public_html',1)[-1]
            if not origin.startswith('/wp-content/uploads/'):continue
            # The catalogue URL points at the download sheet. Inventory the
            # underlying file too, without inspecting any unrelated uploads.
            source=ORIGIN+quote(origin,safe='/-._~')
            target=f'/documentos-publicos/{row["id"]}.pdf'
        result.append({'url_antiga':source,'url_nova':ORIGIN+target,'titulo':row['id'],'tipo':row['tipo'],'draft':True,'origem':'midia-selecionada','evidencia':'docs/migracao/arquivos-versionados.csv'})
    return result

def inventory(root: Path) -> list[dict]:
    rows=consolidate(collect_candidates(root),root)
    file=root/'docs/migracao/urls.csv';file.parent.mkdir(parents=True,exist_ok=True)
    with file.open('w',encoding='utf-8',newline='') as output:
        writer=csv.DictWriter(output,fieldnames=COLUMNS,lineterminator='\n');writer.writeheader();writer.writerows(rows)
    return rows

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['inventory','check','generate'])
    parser.add_argument('--project-root',type=Path,default=Path(__file__).resolve().parent.parent)
    args=parser.parse_args();root=args.project_root.absolute()
    try:
        rows=inventory(root) if args.action=='inventory' else read_csv(root/'docs/migracao/urls.csv')
        if not rows:raise ValueError('Inventário ausente ou vazio.')
        sources=[row['url_antiga'] for row in rows]
        if len(sources)!=len(set(sources)):raise ValueError('Inventário tem origens duplicadas.')
        rules=validate_redirects(read_csv(root/'docs/migracao/redirects-aprovados.csv'),root,rows)
        if args.action=='generate':write_review_file(root,root/'.cache/migracao/.htaccess',render_htaccess(rules))
        print(json.dumps({'urls':len(rows),'estados':dict(Counter(row['revisao'] for row in rows)),'regras_aprovadas':len(rules),'publicado':False},ensure_ascii=False))
    except (OSError,ValueError,KeyError) as error:
        parser.exit(1,f'Migração interrompida: {type(error).__name__}: {error}\n')

if __name__=='__main__':main()
