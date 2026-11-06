"""Security and preservation tests using synthetic WordPress exports only."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[2] / 'scripts' / 'migrate_wordpress.py'


def wxr(items):
    return ('<?xml version="1.0"?><rss xmlns:wp="http://wordpress.org/export/1.2/" '
            'xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>'
            + ''.join(items) + '</channel></rss>').encode()


def item(kind='post', slug='noticia-de-teste', title='Notícia de teste', body='<p>Texto institucional.</p>', extra=''):
    return f'''<item><title>{title}</title><link>https://institutofluir.org.br/{slug}/</link>
    <wp:post_id>101</wp:post_id><wp:post_type>{kind}</wp:post_type>
    <wp:post_name>{slug}</wp:post_name><wp:status>publish</wp:status>
    <wp:post_date>2025-01-02 10:30:00</wp:post_date>
    <content:encoded><![CDATA[{body}]]></content:encoded>{extra}</item>'''


class MigrationTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue(SCRIPT.is_file(), 'Conversor offline ainda não implementado')
        spec = importlib.util.spec_from_file_location('fluir_migrate', SCRIPT)
        self.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.module)

    def test_defaults_to_draft_and_keeps_provenance(self):
        draft = self.module.parse_wxr(wxr([item()]))[0]
        self.assertEqual(draft['collection'], 'noticias')
        self.assertIs(draft['frontmatter']['draft'], True)
        self.assertEqual(draft['frontmatter']['wordpressId'], '101')
        self.assertEqual(draft['frontmatter']['date'], '2025-01-02T10:30:00')
        self.assertEqual(draft['body'], 'Texto institucional.')

    def test_post_categories_determine_editorial_type_instead_of_treating_every_post_as_news(self):
        for name,slug,expected in [('Projetos','projetos','projeto'),('Edital','edital','edital'),('Esporte','esporte','noticia'),('Sem categoria','sem-categoria','noticia'),('Nome alterado','projetos','projeto')]:
            with self.subTest(category=name):
                category=f'<category domain="category" nicename="{slug}"><![CDATA[{name}]]></category>'
                draft=self.module.parse_wxr(wxr([item(extra=category)]))[0]
                self.assertEqual(draft['frontmatter'].get('editorialType'),expected)
                self.assertEqual(draft['frontmatter']['categories'],[name])
                self.assertEqual(draft['frontmatter']['categorySlugs'],[slug])
        tag='<category domain="post_tag" nicename="projetos">Projetos</category>'
        self.assertEqual(self.module.parse_wxr(wxr([item(extra=tag)]))[0]['frontmatter'].get('editorialType'),'noticia')

    def test_only_whitelisted_editorial_types_and_pages(self):
        data = wxr([item(), item('attachment'), item('wpdmpro'), item('fusion_form'),
                    item('page', 'contato'), item('page', 'nossa-historia'),
                    item('avada_faq', 'pergunta-de-teste')])
        drafts = self.module.parse_wxr(data)
        self.assertEqual([d['collection'] for d in drafts], ['noticias', 'paginas', 'faq'])
        self.assertEqual(drafts[1]['slug'], 'importado-nossa-historia')

    def test_does_not_export_plugin_metadata_or_authors(self):
        secret = '<wp:postmeta><wp:meta_key>__wpdm_masterkey</wp:meta_key><wp:meta_value>SECRET_TEST_VALUE</wp:meta_value></wp:postmeta>'
        drafts = self.module.parse_wxr(wxr([item(extra=secret)]))
        self.assertNotIn('SECRET_TEST_VALUE', json.dumps(drafts))
        self.assertNotIn('__wpdm', json.dumps(drafts))

    def test_preserves_text_and_lists_without_avada_shortcodes(self):
        html = '[fusion_builder_container]<h2>Atividades</h2>[fusion_text]<p>Texto <strong>importante</strong>.</p><ul><li>Primeira</li><li>Segunda</li></ul>[/fusion_text][/fusion_builder_container]'
        text = self.module.html_to_markdown(html)
        self.assertIn('## Atividades', text)
        self.assertIn('Texto **importante**.', text)
        self.assertIn('- Primeira', text)
        self.assertNotIn('[fusion_', text)
        self.assertNotIn('<', text)

    def test_discards_scripts_images_and_form_contents(self):
        html = '<p>Público.</p><script>SECRET_SCRIPT</script><form>PRIVATE_FORM</form><img src="private.jpg" alt="Private"><iframe>PRIVATE_FRAME</iframe>'
        text = self.module.html_to_markdown(html)
        self.assertEqual(text, 'Público.')

    def test_rejects_dangerous_links_and_unreviewed_downloads(self):
        html = '<p><a href="javascript:alert(1)">JS</a> <a href="//evil.test">externo</a> <a href="https://institutofluir.org.br/wp-content/uploads/formidable/doc.pdf">PDF</a> <a href="https://institutofluir.org.br/download/estatuto/">download</a> <a href="https://institutofluir.org.br/noticias/">Notícias</a></p>'
        text = self.module.html_to_markdown(html)
        self.assertNotIn('javascript:', text)
        self.assertNotIn('evil.test', text)
        self.assertNotIn('uploads/', text)
        self.assertNotIn('/download/', text)
        self.assertIn('[Notícias](https://institutofluir.org.br/noticias/)', text)

    def test_removes_shared_cloud_documents_without_losing_labels_or_post_provenance(self):
        hosts = ['drive.google.com', 'docs.google.com', 'dropbox.com', 'www.dropbox.com', 'onedrive.live.com', '1drv.ms']
        body = '<p>' + ' '.join(f'<a href="https://{host}/document/PRIVATE_TEST_ID">Documento</a>' for host in hosts) + '</p>'
        draft = self.module.parse_wxr(wxr([item(body=body)]))[0]
        self.assertEqual(draft['body'].count('Documento'), len(hosts))
        self.assertNotIn('PRIVATE_TEST_ID', json.dumps(draft))
        self.assertEqual(draft['frontmatter']['sourceUrl'], 'https://institutofluir.org.br/noticia-de-teste/')

    def test_normalizes_legacy_phone_links_and_redacts_private_identifiers(self):
        html = '<p>CPF 123.456.789-00, pessoal@example.test; telefone (62) 98153-2630.</p><a href="tel:62981532630">Ligar</a><a href="https://wa.me/5562981532630">WhatsApp</a>'
        text = self.module.html_to_markdown(html)
        self.assertNotIn('123.456.789-00', text)
        self.assertNotIn('pessoal@example.test', text)
        self.assertNotIn('98153', text)
        self.assertIn('tel:+5562996440254', text)
        self.assertIn('https://wa.me/5562996440254', text)

    def test_redacts_cpf_without_punctuation(self):
        text = self.module.html_to_markdown('<p>CPF: 12345678900</p>')
        self.assertNotIn('12345678900', text)

    def test_rejects_sensitive_query_links(self):
        text = self.module.html_to_markdown('<a href="https://example.test/?access_token=TEST_SECRET">Consulta</a>')
        self.assertNotIn('TEST_SECRET', text)

    def test_empty_source_body_uses_title_as_description(self):
        draft = self.module.parse_wxr(wxr([item(body='')]))[0]
        self.assertEqual(draft['frontmatter']['description'], 'Notícia de teste')

    def test_encoded_html_does_not_escape_as_raw_html(self):
        text = self.module.html_to_markdown('<p>&lt;script&gt;bad&lt;/script&gt; &lt;div&gt;word&lt;/div&gt;</p>')
        self.assertNotIn('<script>', text)
        self.assertNotIn('<div>', text)

    def test_rejects_dtd_and_entity_declarations(self):
        for data in [b'<!DOCTYPE rss [<!ENTITY x "bad">]><rss/>', b'<!ENTITY x SYSTEM "file:///etc/passwd"><rss/>']:
            with self.assertRaises(ValueError):
                self.module.parse_wxr(data)

    def test_refuses_to_write_outside_content_and_to_overwrite(self):
        draft = self.module.parse_wxr(wxr([item()]))
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with self.assertRaises(ValueError):
                self.module.write_drafts(draft, root / 'public', root)
            out = root / 'src/content'
            paths = self.module.write_drafts(draft, out, root)
            original = paths[0].read_bytes()
            self.assertIn('draft: true', original.decode())
            with self.assertRaises(FileExistsError):
                self.module.write_drafts(draft, out, root)
            self.assertEqual(paths[0].read_bytes(), original)

    def test_rejects_slug_traversal_and_symlink_escape(self):
        draft = self.module.parse_wxr(wxr([item()]))
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            out = root / 'src/content'
            draft[0]['slug'] = '../../escape'
            with self.assertRaises(ValueError):
                self.module.write_drafts(draft, out, root)
            draft[0]['slug'] = 'seguro'
            out.mkdir(parents=True)
            outside = root / 'outside'
            outside.mkdir()
            (out / 'noticias').symlink_to(outside, target_is_directory=True)
            with self.assertRaises(ValueError):
                self.module.write_drafts(draft, out, root)

    def test_cli_help_does_not_read_or_write_exports(self):
        result = subprocess.run([sys.executable, str(SCRIPT), '--help'], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0)
        self.assertIn('--input', result.stdout)
        self.assertIn('--output', result.stdout)


if __name__ == '__main__':
    unittest.main()
