"""Synthetic fixtures for selective media recovery; no private backup data."""
import csv
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest

SCRIPTS = Path(__file__).resolve().parents[2] / 'scripts'
sys.path.insert(0, str(SCRIPTS))


def wxr(items):
    return ('<rss xmlns:wp="http://wordpress.org/export/1.2/" '
            'xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>'
            + ''.join(items) + '</channel></rss>').encode()


def meta(key, value):
    return f'<wp:postmeta><wp:meta_key>{key}</wp:meta_key><wp:meta_value>{value}</wp:meta_value></wp:postmeta>'


def attachment(id, path, alt=''):
    return f'<item><wp:post_type>attachment</wp:post_type><wp:post_id>{id}</wp:post_id><wp:attachment_url>https://institutofluir.org.br/wp-content/uploads/{path}</wp:attachment_url>{meta("_wp_attached_file", path)}{meta("_wp_attachment_image_alt", alt)}</item>'


def post(body='', thumb='10', status='publish'):
    return f'<item><title>Notícia de teste</title><wp:post_type>post</wp:post_type><wp:post_id>101</wp:post_id><wp:post_name>noticia-de-teste</wp:post_name><wp:status>{status}</wp:status><content:encoded><![CDATA[{body}]]></content:encoded>{meta("_thumbnail_id", thumb)}</item>'


class AssetsTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue((SCRIPTS / 'migrate_assets.py').is_file(), 'Recuperação de mídias ainda não implementada')
        spec = importlib.util.spec_from_file_location('fluir_assets', SCRIPTS / 'migrate_assets.py')
        self.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.module)
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.uploads = self.root / 'public_html/wp-content/uploads'
        self.uploads.mkdir(parents=True)

    def image(self, path):
        file = self.uploads / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(b'image fixture')
        return file

    def test_recovers_cover_avada_html_and_wordpress_gallery_using_originals(self):
        for path in ['2025/01/capa.jpg', '2025/01/galeria.jpg', '2025/01/terceira.jpg']:
            self.image(path)
        body = ('[fusion_image image_id="11|medium" image="https://institutofluir.org.br/wp-content/uploads/2025/01/galeria-300x200.jpg" /]'
                '<img src="https://institutofluir.org.br/wp-content/uploads/2025/01/capa.jpg">[gallery ids="12,11"]')
        records = self.module.plan_news_media(wxr([attachment('10', '2025/01/capa.jpg'), attachment('11', '2025/01/galeria.jpg'), attachment('12', '2025/01/terceira.jpg'), post(body)]), self.uploads)
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]['cover']['key'], 'wp-10')
        self.assertEqual([image['key'] for image in records[0]['gallery']], ['wp-11', 'wp-12'])
        self.assertTrue(str(records[0]['gallery'][0]['source']).endswith('galeria.jpg'))

    def test_does_not_invent_cover_or_import_unpublished_news(self):
        result = self.module.plan_news_media(wxr([post(thumb=''), post(status='draft')]), self.uploads)
        self.assertEqual(len(result), 1)
        self.assertIsNone(result[0]['cover'])
        self.assertEqual(result[0]['gallery'], [])

    def test_rejects_formidable_external_paths_and_symlinks(self):
        self.image('2025/01/ok.jpg')
        (self.uploads / '2025/01/link.jpg').symlink_to(self.uploads / '2025/01/ok.jpg')
        for value in ['formidable/1/private.jpg', '../outside.jpg', '2025/01/link.jpg', '2025/01/../../secret.jpg', '2025/01/x.php']:
            with self.subTest(value=value), self.assertRaises(ValueError):
                self.module.safe_source(self.uploads, value, image=True)
        for url in ['https://external.test/wp-content/uploads/2025/01/ok.jpg', 'https://institutofluir.org.br/wp-content/uploads/formidable/1/private.jpg', 'https://institutofluir.org.br/wp-content/uploads/2025/01/%2e%2e/secret.jpg']:
            self.assertIsNone(self.module.image_url_path(url))

    def test_missing_referenced_file_is_reported_instead_of_silently_omitted(self):
        with self.assertRaises(FileNotFoundError):
            self.module.plan_news_media(wxr([attachment('10', '2025/01/missing.jpg'), post()]), self.uploads)

    def test_does_not_recover_shortcodes_from_forms_scripts_or_self_closed_frames(self):
        self.image('2025/01/publica.jpg')
        self.image('2025/01/retida.jpg')
        source = ('<form><p>[fusion_image image_id="11" /]</p></form>'
                  '<script>const fixture = \'[gallery ids="11"]\';</script>'
                  '<iframe />[fusion_image image_id="10" /]')
        result = self.module.plan_news_media(wxr([attachment('10', '2025/01/publica.jpg'), attachment('11', '2025/01/retida.jpg'), post(source, thumb='')]), self.uploads)
        self.assertEqual([image['key'] for image in result[0]['gallery']], ['wp-10'])

    def test_copies_pdf_only_after_hash_check_and_keeps_draft_state(self):
        file = self.image('download-manager-files/documento.pdf')
        data = b'%PDF-1.4\nsynthetic fixture\n%%EOF\n'
        file.write_bytes(data)
        md = self.root / 'src/content/documentos/documento.md'
        md.parent.mkdir(parents=True)
        md.write_text('---\ntitle: "Documento"\ndraft: true\napproved: false\nfile: null\n---\n\nTexto editorial preservado.\n')
        row = {'slug_wordpress':'documento', 'arquivo_local':str(file.relative_to(self.root)), 'sha256':hashlib.sha256(data).hexdigest(), 'tamanho_bytes':str(len(data)), 'url_antiga':'https://institutofluir.org.br/download/documento/'}
        result = self.module.copy_document(row, self.root)
        self.assertEqual((self.root / result['destino']).read_bytes(), data)
        self.assertIn('draft: true', md.read_text())
        self.assertIn('approved: false', md.read_text())
        self.assertIn('Texto editorial preservado.', md.read_text())
        self.module.copy_document(row, self.root)
        row['sha256'] = '0' * 64
        with self.assertRaises(ValueError): self.module.copy_document(row, self.root)

    def test_refuses_conflicting_destination_and_preserves_edited_alternative_text(self):
        target = self.root / 'src/assets/documentos/teste.pdf'
        target.parent.mkdir(parents=True)
        target.write_bytes(b'manual editorial change')
        with self.assertRaises(FileExistsError): self.module.write_verified(target, b'other bytes', self.root)
        md = self.root / 'noticia.md'
        md.write_text('---\ntitle: "Notícia"\ncover: "/imagens/noticias/wp-10.webp"\ncoverAlt: "Descrição revisada"\ngallery: []\n---\n\nCorpo preservado.\n')
        self.module.update_frontmatter(md, {'cover':'/imagens/noticias/wp-10.webp', 'coverAlt':'Descrição automática', 'gallery':[]})
        self.assertIn('Descrição revisada', md.read_text())
        self.assertNotIn('Descrição automática', md.read_text())
        self.assertTrue(md.read_text().endswith('Corpo preservado.\n'))

    def test_preserves_gallery_alternative_text_and_catalogue_review_on_repeat(self):
        md = self.root / 'noticia.md'
        md.write_text('---\ntitle: "Notícia"\ngallery: [{"src":"/imagens/noticias/wp-11.webp","alt":"Descrição revisada","width":640,"height":480}]\n---\n\nTexto.\n')
        self.module.update_frontmatter(md, {'gallery':[{'src':'/imagens/noticias/wp-11.webp','alt':'Automática','width':640,'height':480}]})
        self.assertIn('Descrição revisada', md.read_text())
        catalogue = self.root / 'catalogue.csv'
        self.module.write_catalog(catalogue, [{'id':'wp-11','bytes':10,'revisao_alt':'inspecionado'}], self.root)
        self.module.write_catalog(catalogue, [{'id':'wp-11','bytes':10,'revisao_alt':'pendente'}, {'id':'wp-12','bytes':20,'revisao_alt':'pendente'}], self.root)
        with catalogue.open() as source:
            rows = list(csv.DictReader(source))
        self.assertEqual(rows[0]['revisao_alt'], 'inspecionado')
        self.assertEqual(rows[1]['revisao_alt'], 'pendente')

    def test_rejects_symlinked_destination_ancestor(self):
        outside = self.root / 'outside'
        outside.mkdir()
        (self.root / 'src').symlink_to(outside, target_is_directory=True)
        with self.assertRaises(ValueError): self.module.write_verified(self.root / 'src/assets/x.pdf', b'%PDF-', self.root)


if __name__ == '__main__':
    unittest.main()
