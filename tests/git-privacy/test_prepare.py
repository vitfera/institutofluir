import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('prepare_history',ROOT/'scripts/prepare-clean-history.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class PrepareTests(unittest.TestCase):
    def test_preparation_preserves_final_tree_and_source_history(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            def git(*args):return subprocess.check_output(['git','-C',str(root),*args],stderr=subprocess.DEVNULL)
            git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid')
            file=root/'src/assets/documentos/fixture.pdf';file.parent.mkdir(parents=True)
            original=b'%PDF-1.7 synthetic\x00\nblob\ndata 4\nAAAA\xff'
            file.write_bytes(original);git('add','.');git('commit','-qm','Original sintético')
            file.write_bytes(b'%PDF-1.7 public synthetic copy')
            catalog=root/'docs/migracao/originais-restritos.json';catalog.parent.mkdir(parents=True)
            catalog.write_text(json.dumps({'arquivos':[{'arquivo':'src/assets/documentos/fixture.pdf','sha256_original':hashlib.sha256(original).hexdigest()}]}))
            git('add','.');git('commit','-qm','Cópia sintética\n\nblob\ndata 4\nAAAA')
            source=git('rev-parse','HEAD').decode().strip()
            result=module.prepare(root)
            self.assertEqual(result['replacedOriginalBlobs'],1)
            self.assertEqual(result['commits'],2)
            self.assertEqual(source,git('rev-parse','HEAD').decode().strip())
            self.assertNotEqual(source,result['cleanHead'])
            with self.assertRaises(ValueError):
                file.write_bytes(b'%PDF-1.7 uncommitted');module.prepare(root)
