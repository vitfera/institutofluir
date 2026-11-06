import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts'))
from migrate_wordpress import html_to_markdown

class EditorialStructureTests(unittest.TestCase):
    def test_wordpress_plain_text_paragraphs_are_not_collapsed(self):
        self.assertEqual(html_to_markdown('Primeiro parágrafo.\n\nSegundo parágrafo.'),'Primeiro parágrafo.\n\nSegundo parágrafo.')

    def test_article_subheadings_begin_at_h2(self):
        self.assertEqual(html_to_markdown('<h3>Seção</h3><p>Texto.</p><h4>Detalhe</h4>'),'## Seção\n\nTexto.\n\n### Detalhe')
