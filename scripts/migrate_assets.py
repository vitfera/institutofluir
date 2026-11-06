#!/usr/bin/env python3
"""Recover only editorial media explicitly linked by WXR and the PDF catalogue.

No network, no WordPress execution, no publication-state changes. Source files
are read only; destinations are checked before writing and never replaced when
their bytes differ. Re-running preserves editorial alternative-text changes.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

from migrate_wordpress import NS, clean_scalar, parse_wxr, slugify

IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.avif'}
HOSTS = {'institutofluir.org.br', 'www.institutofluir.org.br'}
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def assert_safe_path(root: Path, path: Path) -> None:
    root, path = root.absolute(), path.absolute()
    try:
        relative = path.relative_to(root)
    except ValueError as error:
        raise ValueError('Caminho fora da raiz permitida.') from error
    if '..' in relative.parts or root.is_symlink():
        raise ValueError('Travessia ou link simbólico não permitido.')
    current = root
    for part in relative.parts:
        current /= part
        if current.is_symlink():
            raise ValueError('Link simbólico não permitido.')


def safe_source(uploads: Path, relative: str, image: bool = False) -> Path:
    relative = unquote(relative)
    if '\\' in relative or any(ord(c) < 32 for c in relative):
        raise ValueError('Caminho de origem inválido.')
    parts = Path(relative).parts
    if not parts or Path(relative).is_absolute() or '..' in parts or any(p.lower() == 'formidable' for p in parts):
        raise ValueError('Origem privada ou fora de uploads.')
    file = uploads / relative
    assert_safe_path(uploads, file)
    if image and (not re.fullmatch(r'\d{4}/\d{2}/[^/]+', relative) or file.suffix.lower() not in IMAGE_EXTENSIONS):
        raise ValueError('Somente imagens editoriais de pastas anuais/mensais.')
    if not file.is_file():
        raise FileNotFoundError('Mídia referenciada não localizada no backup.')
    return file


def image_url_path(value: str) -> str | None:
    try:
        url = urlsplit(unescape(value.strip()))
        path = unquote(url.path)
        prefix = '/wp-content/uploads/'
        if url.scheme not in {'http', 'https'} or url.hostname not in HOSTS or url.username or url.password or url.query or url.fragment:
            return None
        if not path.startswith(prefix):
            return None
        relative = path[len(prefix):]
        if not re.fullmatch(r'\d{4}/\d{2}/[^/\\]+', relative) or '..' in Path(relative).parts:
            return None
        return relative if Path(relative).suffix.lower() in IMAGE_EXTENSIONS else None
    except ValueError:
        return None


def post_meta(item: ET.Element) -> dict[str, str]:
    return {m.findtext('wp:meta_key', default='', namespaces=NS): m.findtext('wp:meta_value', default='', namespaces=NS)
            for m in item.findall('wp:postmeta', NS)}


class BodyImages(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.images = []
        self.blocked = []
        self.editorial_text = []

    def handle_starttag(self, tag, attrs):
        if tag in {'script', 'style', 'form', 'iframe', 'template'}:
            self.blocked.append(tag)
        if tag == 'img' and not self.blocked:
            attrs = dict(attrs)
            id_match = re.search(r'(?:^|\s)wp-image-(\d+)(?:\s|$)', attrs.get('class', ''))
            self.images.append({'id': id_match.group(1) if id_match else '', 'url': attrs.get('src', ''), 'alt': attrs.get('alt', '')})

    def handle_endtag(self, tag):
        if tag in self.blocked:
            # Closing a blocked ancestor also closes any incomplete nested
            # blocked elements, matching the source HTML boundary.
            index = len(self.blocked) - 1 - self.blocked[::-1].index(tag)
            del self.blocked[index:]

    def handle_data(self, data):
        if not self.blocked:
            self.editorial_text.append(data)


def body_images(body: str) -> list[dict]:
    parser = BodyImages()
    parser.feed(body)
    images = list(parser.images)
    # Avada stores IDs with a size suffix, e.g. 5452|medium. Prefer the ID's
    # original attachment over the small URL inside the builder shortcode.
    shortcode_source = '\n'.join(parser.editorial_text)
    for match in re.finditer(r'\[(fusion_image(?:frame)?|gallery)\b([^\]]*)\]([^\[]*)', shortcode_source, re.I):
        kind, attributes, inner = match.groups()
        attrs = {a.lower(): unescape(b or c) for a, b, c in re.findall(r'([\w-]+)\s*=\s*(?:"([^"]*)"|\x27([^\x27]*)\x27)', attributes)}
        if kind.lower() == 'gallery':
            for id in re.findall(r'\d+', attrs.get('ids', '')):
                images.append({'id': id, 'url': '', 'alt': ''})
        else:
            id = re.match(r'\d+', attrs.get('image_id', ''))
            url = attrs.get('image', '') or inner.strip()
            if id or image_url_path(url):
                images.append({'id': id.group(0) if id else '', 'url': url, 'alt': attrs.get('alt', '')})
    return images


def plan_news_media(data: bytes, uploads: Path) -> list[dict]:
    # Reuse the hardened size, encoding, DTD/entity and WXR checks.
    parse_wxr(data)
    items = ET.fromstring(data.decode('utf-8-sig')).findall('channel/item')
    attachments, by_path = {}, {}
    for item in items:
        if item.findtext('wp:post_type', namespaces=NS) != 'attachment':
            continue
        metadata = post_meta(item)
        id = item.findtext('wp:post_id', default='', namespaces=NS)
        source_url = item.findtext('wp:attachment_url', default='', namespaces=NS)
        relative = metadata.get('_wp_attached_file') or image_url_path(source_url)
        if not id.isdigit() or not relative:
            continue
        attachment = {'id': id, 'relative': relative, 'url': source_url, 'alt': clean_scalar(metadata.get('_wp_attachment_image_alt', ''))}
        attachments[id] = attachment
        by_path[relative] = attachment

    def recover(reference, title):
        attachment = attachments.get(reference.get('id', ''))
        if attachment is None:
            relative = image_url_path(reference.get('url', ''))
            if relative is None:
                raise ValueError('Referência de imagem sem origem editorial válida.')
            attachment = by_path.get(relative) or {'id': '', 'relative': relative, 'url': reference['url'], 'alt': ''}
        file = safe_source(uploads, attachment['relative'], image=True)
        key = 'wp-' + attachment['id'] if attachment['id'] else 'url-' + digest(attachment['relative'].encode())[:16]
        return {'key': key, 'source': file, 'relative': attachment['relative'], 'url': attachment['url'],
                'source_sha256': digest(file.read_bytes()),
                'alt': clean_scalar(reference.get('alt', '') or attachment['alt']) or f'Imagem da notícia: {title}.'}

    result = []
    for item in items:
        if item.findtext('wp:post_type', namespaces=NS) != 'post' or item.findtext('wp:status', namespaces=NS) != 'publish':
            continue
        title = clean_scalar(item.findtext('title', default=''))
        id = item.findtext('wp:post_id', default='', namespaces=NS)
        slug = slugify(item.findtext('wp:post_name', default='', namespaces=NS) or title)
        thumbnail = post_meta(item).get('_thumbnail_id', '')
        cover = recover({'id': thumbnail}, title) if thumbnail else None
        seen = {cover['relative']} if cover else set()
        gallery = []
        for reference in body_images(item.findtext('content:encoded', default='', namespaces=NS)):
            image = recover(reference, title)
            if image['relative'] not in seen:
                gallery.append(image)
                seen.add(image['relative'])
        result.append({'id': id, 'slug': slug, 'cover': cover, 'gallery': gallery})
    return result


def write_verified(target: Path, data: bytes, root: Path) -> None:
    assert_safe_path(root, target)
    if target.exists():
        if not target.is_file() or target.read_bytes() != data:
            raise FileExistsError('Destino existente difere da mídia recuperada; revisão manual necessária.')
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open('xb') as output:
        output.write(data)


def update_frontmatter(file: Path, updates: dict) -> None:
    source = file.read_text(encoding='utf-8')
    if not source.startswith('---\n') or '\n---\n' not in source[4:]:
        raise ValueError('Markdown de destino sem frontmatter válido.')
    front, body = source[4:].split('\n---\n', 1)
    lines = front.splitlines()
    existing = {}
    for line in lines:
        match = re.match(r'^([A-Za-z][\w]*):\s*(.*)$', line)
        if match and match.group(1) in updates:
            try:
                existing[match.group(1)] = json.loads(match.group(2))
            except json.JSONDecodeError as error:
                raise ValueError('Campo de mídia editado fora do formato gerado; requer revisão manual.') from error
    for key, value in existing.items():
        if key == 'coverAlt':
            updates[key] = value
        elif key == 'gallery':
            if [i['src'] for i in value] != [i['src'] for i in updates[key]]:
                raise ValueError('Galeria editada não pode ser sobrescrita automaticamente.')
            by_src = {image['src']: image for image in value}
            updates[key] = [{**image, 'alt': by_src[image['src']]['alt']} for image in updates[key]]
        elif value != updates[key]:
            raise ValueError('Campo de mídia existente difere do vínculo recuperado.')
    kept = [line for line in lines if line.split(':', 1)[0] not in updates]
    kept.extend(f'{key}: {json.dumps(value, ensure_ascii=False)}' for key, value in updates.items())
    result = '---\n' + '\n'.join(kept) + '\n---\n' + body
    if result != source:
        file.write_text(result, encoding='utf-8')


def copy_document(row: dict, root: Path) -> dict:
    slug = row['slug_wordpress']
    if not SLUG.fullmatch(slug):
        raise ValueError('Slug de documento inválido.')
    source = root / row['arquivo_local']
    assert_safe_path(root, source)
    uploads = root / 'public_html/wp-content/uploads'
    try:
        relative = str(source.relative_to(uploads))
    except ValueError as error:
        raise ValueError('Documento fora do acervo de uploads.') from error
    if not (relative.startswith('download-manager-files/') or re.fullmatch(r'\d{4}/\d{2}/[^/]+\.pdf', relative, re.I)):
        raise ValueError('Documento fora das origens de downloads catalogados.')
    file = safe_source(uploads, relative)
    data = file.read_bytes()
    sha = digest(data)
    if file.suffix.lower() != '.pdf' or not data.startswith(b'%PDF-') or sha != row['sha256'] or len(data) != int(row['tamanho_bytes']):
        raise ValueError('Documento difere do tamanho/hash/cabeçalho conferidos no catálogo.')
    destination = root / f'src/assets/documentos/{slug}.pdf'
    write_verified(destination, data, root)
    markdown = root / f'src/content/documentos/{slug}.md'
    assert_safe_path(root, markdown)
    updates = {'sourceFile': str(destination.relative_to(root)), 'sourceSha256': sha, 'sourceBytes': len(data)}
    update_frontmatter(markdown, updates)
    return {'tipo': 'documento', 'id': slug, 'origem': row['arquivo_local'], 'url_origem': row.get('url_antiga', ''),
            'destino': updates['sourceFile'], 'bytes': len(data), 'sha256': sha}


def write_catalog(file: Path, rows: list[dict], root: Path):
    assert_safe_path(root, file)
    file.parent.mkdir(parents=True, exist_ok=True)
    if file.exists() and 'revisao_alt' in rows[0]:
        with file.open(encoding='utf-8', newline='') as previous:
            reviews = {row['id']: row.get('revisao_alt') for row in csv.DictReader(previous)}
        rows = [{**row, 'revisao_alt': reviews.get(row['id']) or row['revisao_alt']} for row in rows]
    with file.open('w', encoding='utf-8', newline='') as output:
        writer = csv.DictWriter(output, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def migrate(root: Path, data: bytes) -> dict:
    root = root.absolute()
    uploads = root / 'public_html/wp-content/uploads'
    assert_safe_path(root, uploads)
    news = plan_news_media(data, uploads)
    images, usage = {}, {}
    for post in news:
        for image in ([post['cover']] if post['cover'] else []) + post['gallery']:
            images.setdefault(image['key'], image)
            usage.setdefault(image['key'], []).append(post['id'])
    image_rows, versioned = [], []
    helper = Path(__file__).with_name('optimize-image.mjs')
    with tempfile.TemporaryDirectory(prefix='fluir-media-') as temp_dir:
        for key, image in images.items():
            large, thumb = Path(temp_dir) / f'{key}.webp', Path(temp_dir) / f'{key}-640.webp'
            process = subprocess.run(['node', str(helper), str(image['source']), str(large), str(thumb)], check=True, capture_output=True, text=True)
            size = json.loads(process.stdout)
            image.update(size)
            for variant in [large, thumb]:
                destination = root / 'src/assets/noticias' / variant.name
                optimized = variant.read_bytes()
                write_verified(destination, optimized, root)
                versioned.append({'tipo': 'imagem', 'id': key, 'origem': str(image['source'].relative_to(root)), 'url_origem': image['url'],
                                  'destino': str(destination.relative_to(root)), 'bytes': len(optimized), 'sha256': digest(optimized)})
            image_rows.append({'id': key, 'noticias_wordpress': '|'.join(dict.fromkeys(usage[key])), 'origem': str(image['source'].relative_to(root)),
                               'url_origem': image['url'], 'sha256_original': image['source_sha256'], 'bytes_original': image['source'].stat().st_size,
                               'destino': f'src/assets/noticias/{key}.webp', 'sha256_webp': digest(large.read_bytes()), 'bytes_webp': large.stat().st_size,
                               'largura': size['width'], 'altura': size['height'], 'miniatura': f'src/assets/noticias/{key}-640.webp',
                               'bytes_miniatura': thumb.stat().st_size, 'revisao_alt': 'pendente'})
        for post in news:
            def fields(image):
                optimized = images[image['key']]
                return {'src': f'/imagens/noticias/{image["key"]}.webp', 'alt': image['alt'], 'width': optimized['width'], 'height': optimized['height']}
            updates = {'gallery': [fields(image) for image in post['gallery']]}
            if post['cover']:
                cover = fields(post['cover'])
                updates.update({'cover': cover['src'], 'coverAlt': cover['alt'], 'coverWidth': cover['width'], 'coverHeight': cover['height']})
            file = root / f'src/content/noticias/{post["slug"]}.md'
            assert_safe_path(root, file)
            update_frontmatter(file, updates)
    with (root / 'docs/migracao/documentos-recuperados.csv').open(encoding='utf-8', newline='') as source:
        documents = [copy_document(row, root) for row in csv.DictReader(source)]
    versioned.extend(documents)
    write_catalog(root / 'docs/migracao/imagens-recuperadas.csv', image_rows, root)
    write_catalog(root / 'docs/migracao/arquivos-versionados.csv', versioned, root)
    return {'noticias': len(news), 'capas': sum(bool(p['cover']) for p in news), 'imagens_unicas': len(images),
            'imagens_com_miniaturas': len(images) * 2, 'pdfs': len(documents),
            'bytes_versionados': sum(row['bytes'] for row in versioned)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, required=True)
    parser.add_argument('--project-root', type=Path, default=Path(__file__).resolve().parent.parent)
    args = parser.parse_args()
    try:
        result = migrate(args.project_root, args.input.read_bytes())
    except (OSError, ValueError, ET.ParseError, subprocess.SubprocessError) as error:
        parser.exit(1, f'Recuperação interrompida: {type(error).__name__}; confira os destinos e o catálogo.\n')
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()
