"""Synthetic PDF privacy tests; no identifiers from the Institute's documents."""
import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest

import pymupdf as fitz

MODULE = Path(__file__).resolve().parents[2] / 'scripts/redact-documents.py'


class PublicCopyTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue(MODULE.is_file(), 'Derivação pública ainda não implementada')
        spec = importlib.util.spec_from_file_location('fluir_redact', MODULE)
        self.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.module)
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.source = self.root / 'source.pdf'
        document = fitz.open()
        page = document.new_page(width=400, height=300)
        page.insert_text((40, 80), 'CPF de teste: 123.456.789-09')
        page.draw_rect(fitz.Rect(300, 20, 360, 80), fill=(1, 0, 0))
        document.set_metadata({'author':'CPF de teste 123.456.789-09'})
        document.embfile_add('private-test.txt', b'CPF de teste 123.456.789-09')
        document.save(self.source)
        original = self.source.read_bytes()
        self.sha = hashlib.sha256(original).hexdigest()
        box = page.search_for('123.456.789-09')[0]
        self.record = {'arquivo':'source.pdf','sha256':self.sha,'falhas_ocr':0,'paginas_ocr_integral':1,'cpf_validaveis_ocorrencias':1,
            'posicoes_cpf':[{'pagina':1,'x':box.x0,'y':300-box.y1,'width':box.width,'height':box.height,'rotacao':0}]}
        document.close()

    def test_derivative_masks_pixels_drops_original_objects_and_preserves_source(self):
        target=self.root/'public.pdf'
        result=self.module.make_public_copy(self.source,target,self.record,lambda _: [{'x':.75,'y':1-80/300,'width':.15,'height':.2}])
        self.assertEqual(hashlib.sha256(self.source.read_bytes()).hexdigest(),self.sha)
        with fitz.open(target) as document:
            self.assertEqual(document.page_count,1)
            self.assertEqual(document.embfile_count(),0)
            self.assertFalse(list(document[0].widgets() or []))
            self.assertNotIn('123.456.789-09',str(document.metadata)+document[0].get_text())
            self.assertIn('Cópia para consulta',document[0].get_text())
            self.assertEqual(round(document[0].rect.height),338)
            pixel=document[0].get_pixmap(matrix=fitz.Matrix(1,1),alpha=False)
            self.assertEqual(pixel.pixel(330,50),(0,0,0),'Código detectado precisa ser ocultado no raster')
        self.assertEqual(result['cpf_regioes_ocultadas'],1)
        self.assertEqual(result['codigos_ocultados'],1)

    def test_bad_hash_incomplete_ocr_and_missing_positions_stop_derivation(self):
        for record in [{**self.record,'sha256':'0'*64},{**self.record,'falhas_ocr':1},{**self.record,'paginas_ocr_integral':0},{**self.record,'posicoes_cpf':[]}]:
            with self.subTest(record=record), self.assertRaises(ValueError):
                self.module.make_public_copy(self.source,self.root/'public.pdf',record,lambda _:[])

    def test_refuses_overwriting_source_existing_target_and_symlink(self):
        with self.assertRaises(ValueError):self.module.make_public_copy(self.source,self.source,self.record,lambda _:[])
        target=self.root/'public.pdf';target.write_bytes(b'keep me')
        with self.assertRaises(FileExistsError):self.module.make_public_copy(self.source,target,self.record,lambda _:[])
        link=self.root/'link.pdf';link.symlink_to(self.source)
        with self.assertRaises(ValueError):self.module.make_public_copy(link,self.root/'another.pdf',{**self.record,'arquivo':'link.pdf'},lambda _:[])


if __name__ == '__main__':unittest.main()
