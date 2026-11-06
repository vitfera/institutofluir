#!/usr/bin/env python3
"""Convert a reviewed selection of WXR editorial records to unpublished Markdown.

Offline, Python standard library only. This is a preparation tool, not a
publication approval or a general WordPress backup importer.
"""
from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

NS = {'wp': 'http://wordpress.org/export/1.2/', 'content': 'http://purl.org/rss/1.0/modules/content/'}
PAGES = {'nossa-historia', 'nossa-cultura', 'nosso-time', 'institucional'}
COLLECTIONS = {'post': 'noticias', 'avada_faq': 'faq', 'page': 'paginas'}
PHONE_DISPLAY = '(62) 99644-0254'
PHONE_LINK = 'tel:+5562996440254'
WHATSAPP_LINK = 'https://wa.me/5562996440254'
VOID_TAGS = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
DROP_TAGS = {'script', 'style', 'form', 'iframe', 'object', 'embed', 'svg', 'noscript', 'textarea', 'select', 'button', 'template'}
SHORTCODE = re.compile(r'\[/?[A-Za-z_][\w-]*(?:\s+[^\]]*)?\s*/?\]')
CPF = re.compile(r'(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)')
EMAIL = re.compile(r'\b[A-Za-z0-9.!#$%&\x27*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b')
PHONE = re.compile(r'(?<!\d)(?:\+?55[\s.-]*)?(?:\(?\d{2}\)?[\s.-]*)?(?:9\d{4}|\d{4})[\s.-]\d{4}(?!\d)')
SENSITIVE_LINE = re.compile(r'\b(?:RG|endereço residencial|data de nascimento|nome da criança|nome do aluno|responsável legal)\b', re.I)


def safe_link(value: str) -> str | None:
    value = value.strip()
    if any(ord(char) < 32 for char in value):
        return None
    if value.lower().startswith('tel:'):
        return PHONE_LINK
    try:
        parsed = urlsplit(value)
    except ValueError:
        return None
    if parsed.scheme == 'mailto':
        address = parsed.path
        return f'mailto:{address}' if re.fullmatch(r'[A-Za-z0-9._+-]+@institutofluir\.org\.br', address, re.I) else None
    if parsed.scheme not in {'http', 'https'} or not parsed.hostname or parsed.username or parsed.password:
        return None
    if parsed.hostname.lower() in {'wa.me', 'api.whatsapp.com', 'web.whatsapp.com'}:
        return WHATSAPP_LINK
    cloud_documents = {'drive.google.com', 'docs.google.com', 'drive.usercontent.google.com',
                       'dropbox.com', 'dropboxusercontent.com', 'onedrive.live.com',
                       'onedrive.com', '1drv.ms', 'sharepoint.com'}
    host = parsed.hostname.lower()
    if any(host == domain or host.endswith('.' + domain) for domain in cloud_documents):
        return None
    path = unquote(parsed.path).lower()
    if any(part in path for part in ['/wp-content/', '/download/', '/formidable/']):
        return None
    if re.search(r'\.(?:pdf|docx?|xlsx?|zip|csv|xml)(?:/|$)', path):
        return None
    if re.search(r'(?:^|[&;])(?:wpdm|wpdmdl|masterkey|password|token|access_token|api_key|secret)=', parsed.query, re.I):
        return None
    # Parentheses and backslashes may end or alter a Markdown link destination.
    return value.replace('\\', '%5C').replace('(', '%28').replace(')', '%29').replace(' ', '%20')


def redact_text(text: str) -> str:
    text = CPF.sub('[CPF removido]', text)
    text = re.sub(r'(?i)\b(CPF\s*[:.-]?\s*)\d{11}\b', r'\1[CPF removido]', text)
    text = EMAIL.sub(lambda m: m.group(0) if m.group(0).lower().endswith('@institutofluir.org.br') else '[e-mail removido]', text)

    def telephone(match):
        digits = re.sub(r'\D', '', match.group(0))
        if digits.removeprefix('55') in {'62981532630', '981532630', '62996440254', '996440254'}:
            return PHONE_DISPLAY
        return '[telefone removido]'

    text = PHONE.sub(telephone, text)
    text = re.sub(r'https?://[^\s<>]+', lambda m: safe_link(m.group(0)) or '[link removido]', text)
    return text


class EditorialHTML(HTMLParser):
    """Small allow-list renderer: source HTML is never emitted as HTML."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self.skip: list[str] = []
        self.links: list[str | None] = []

    def handle_starttag(self, tag, attrs):
        if self.skip:
            if tag not in VOID_TAGS:
                self.skip.append(tag)
            return
        if tag in DROP_TAGS:
            if tag not in VOID_TAGS:
                self.skip.append(tag)
            return
        attrs = dict(attrs)
        if re.fullmatch(r'h[1-6]', tag):
            # Page templates own h1; imported article subheadings begin at h2.
            self.parts.append('\n\n' + '#' * max(2, int(tag[1])) + ' ')
        elif tag in {'p', 'div', 'section', 'article', 'ul', 'ol', 'table', 'tr'}:
            self.parts.append('\n\n')
        elif tag == 'li':
            self.parts.append('\n- ')
        elif tag == 'br':
            self.parts.append('\n')
        elif tag in {'strong', 'b'}:
            self.parts.append('**')
        elif tag in {'em', 'i'}:
            self.parts.append('*')
        elif tag == 'a':
            target = safe_link(attrs.get('href', '') or '')
            self.links.append(target)
            if target:
                self.parts.append('[')

    def handle_startendtag(self, tag, attrs):
        if tag in {'br', 'hr'} and not self.skip:
            self.parts.append('\n')

    def handle_endtag(self, tag):
        if self.skip:
            if tag in self.skip:
                while self.skip:
                    if self.skip.pop() == tag:
                        break
            return
        if tag == 'a' and self.links:
            target = self.links.pop()
            if target:
                self.parts.append('](' + target + ')')
        elif tag in {'strong', 'b'}:
            self.parts.append('**')
        elif tag in {'em', 'i'}:
            self.parts.append('*')
        elif tag in {'p', 'div', 'section', 'article', 'ul', 'ol', 'li', 'table', 'tr'} or re.fullmatch(r'h[1-6]', tag):
            self.parts.append('\n\n')

    def handle_data(self, data):
        if self.skip:
            return
        # WordPress wpautop treats blank lines in plain text as paragraphs.
        # Keep those boundaries while normalizing incidental HTML whitespace.
        data = '\n\n'.join(re.sub(r'\s+', ' ', redact_text(part)) for part in re.split(r'\n\s*\n', data))
        # Escape Markdown source constructs, then HTML text delimiters. Only
        # structures explicitly produced by this renderer remain active.
        data = re.sub(r'([\\`*_{}\[\]])', r'\\\1', data)
        self.parts.append(escape(data, quote=False))


def html_to_markdown(source: str) -> str:
    source = SHORTCODE.sub('\n', source)
    parser = EditorialHTML()
    parser.feed(source)
    parser.close()
    text = ''.join(parser.parts)
    text = re.sub(r'[ \t]+\n', '\n', text)
    text = re.sub(r'\n[ \t]+', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    levels = [len(match.group(1)) for match in re.finditer(r'^(#{2,6}) ', text, re.M)]
    if levels and min(levels) > 2:
        shift = min(levels) - 2
        text = re.sub(r'^(#{2,6})(?= )', lambda match: '#' * (len(match.group(1)) - shift), text, flags=re.M)
    # Known sensitive labels require manual extraction; do not persist that line.
    text = '\n'.join('[Trecho retido para revisão de dados pessoais.]' if SENSITIVE_LINE.search(line) else line for line in text.splitlines())
    return text.strip()


def clean_scalar(value: str) -> str:
    return re.sub(r'\s+', ' ', html_to_markdown(value)).strip()


def slugify(value: str) -> str:
    value = unicodedata.normalize('NFKD', unquote(value)).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', value).strip('-')


def parse_wxr(data: bytes) -> list[dict]:
    if len(data) > 32 * 1024 * 1024:
        raise ValueError('Exportação excede o limite local de 32 MiB.')
    try:
        source = data.decode('utf-8-sig')
    except UnicodeDecodeError as error:
        raise ValueError('Use uma exportação WXR UTF-8.') from error
    if re.search(r'<!\s*(?:DOCTYPE|ENTITY)\b', source, re.I):
        raise ValueError('Declarações DTD/ENTITY não são permitidas.')
    root = ET.fromstring(source)
    if root.tag != 'rss' or root.find('channel') is None:
        raise ValueError('Exportação WXR inválida: falta rss/channel.')
    drafts = []
    for item in root.findall('channel/item'):
        def field(name):
            return item.findtext('wp:' + name, default='', namespaces=NS)
        kind = field('post_type')
        if kind not in COLLECTIONS or field('status') != 'publish':
            continue
        if kind == 'page' and field('post_name') not in PAGES:
            continue
        post_id = field('post_id')
        slug = slugify(field('post_name') or item.findtext('title', default='')) or 'registro-' + slugify(post_id)
        if kind == 'page':
            slug = 'importado-' + slug
        body = html_to_markdown(item.findtext('content:encoded', default='', namespaces=NS))
        title = clean_scalar(item.findtext('title', default=''))
        summary = re.sub(r'[#*\\\[\]]', '', body)
        summary = re.sub(r'\s+', ' ', summary).strip() or title
        frontmatter = {
            'title': title,
            'description': summary[:157].rstrip() + ('…' if len(summary) > 157 else ''),
            'draft': True,
            'sourceUrl': safe_link(item.findtext('link', default='')),
            'wordpressId': post_id,
        }
        date = field('post_date')
        if date and not date.startswith('0000-'):
            try:
                frontmatter['date'] = datetime.fromisoformat(date).isoformat()
            except ValueError:
                pass
        if kind == 'post':
            categories = [c for c in item.findall('category') if c.get('domain') == 'category']
            frontmatter['categories'] = list(dict.fromkeys(clean_scalar(c.text or '') for c in categories))
            frontmatter['categorySlugs'] = list(dict.fromkeys(slugify(c.get('nicename') or c.text or '') for c in categories))
            source_categories = set(frontmatter['categorySlugs']) | {slugify(name) for name in frontmatter['categories']}
            frontmatter['editorialType'] = 'projeto' if 'projetos' in source_categories else 'edital' if 'edital' in source_categories else 'noticia'
            frontmatter['relatedProjects'] = []
            frontmatter['relatedPartnerships'] = []
        drafts.append({'collection': COLLECTIONS[kind], 'slug': slug, 'frontmatter': frontmatter, 'body': body})
    return drafts


def write_drafts(drafts: list[dict], output_root: Path, project_root: Path) -> list[Path]:
    project_root = project_root.resolve()
    content_root = project_root / 'src/content'
    resolved_content = content_root.resolve()
    output_root = output_root.resolve()
    if not resolved_content.is_relative_to(project_root) or not output_root.is_relative_to(resolved_content):
        raise ValueError('O destino deve ficar dentro de src/content deste projeto.')
    targets = []
    for draft in drafts:
        if draft['collection'] not in COLLECTIONS.values() or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', draft['slug']):
            raise ValueError('Coleção ou slug inválido.')
        target = output_root / draft['collection'] / (draft['slug'] + '.md')
        if not target.resolve().is_relative_to(resolved_content):
            raise ValueError('Destino inválido ou link simbólico fora de src/content.')
        if target.exists() or target.is_symlink():
            raise FileExistsError('Arquivo já existe; a conversão não sobrescreve conteúdo.')
        targets.append(target)
    if len(set(targets)) != len(targets):
        raise ValueError('Slugs duplicados na exportação selecionada.')
    for draft, target in zip(drafts, targets):
        target.parent.mkdir(parents=True, exist_ok=True)
        lines = ['---']
        for key, value in draft['frontmatter'].items():
            # JSON literals are a YAML subset; quoting prevents frontmatter injection.
            lines.append(f'{key}: {json.dumps(value, ensure_ascii=False)}')
        lines.extend(['---', '', draft['body'], ''])
        with target.open('x', encoding='utf-8') as output:
            output.write('\n'.join(lines))
    return targets


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path, help='Arquivo WXR UTF-8 local; nunca enviado pela ferramenta.')
    parser.add_argument('--output', type=Path, help='Destino dentro de src/content; recusa sobrescrita.')
    parser.add_argument('--project-root', type=Path, default=Path(__file__).resolve().parent.parent, help='Raiz do checkout local.')
    parser.add_argument('--dry-run', action='store_true', help='Conta os rascunhos sem escrever arquivos.')
    args = parser.parse_args(argv)
    try:
        drafts = parse_wxr(args.input.read_bytes())
        counts = dict(Counter(d['collection'] for d in drafts))
        if not args.dry_run:
            write_drafts(drafts, args.output or args.project_root / 'src/content', args.project_root)
    except (OSError, ValueError, ET.ParseError) as error:
        # Avoid printing paths, source content or serialized plugin metadata.
        parser.exit(1, f'Conversão interrompida: {type(error).__name__}. Nenhum dado de origem foi exibido.\n')
    print(json.dumps({'draft': True, 'written': not args.dry_run, 'counts': counts}, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
