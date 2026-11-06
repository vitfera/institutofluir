import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

spec=importlib.util.spec_from_file_location('privacy',Path(__file__).resolve().parents[2]/'scripts/check-git-privacy.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class HistoryTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        self.git('init','-q');self.git('config','user.name','Fixture');self.git('config','user.email','fixture@example.invalid')
        self.catalog=self.root/'catalog.json'
        self.private=b'%PDF-1.4 synthetic restricted fixture'
        self.catalog.write_text(json.dumps({'arquivos':[{'sha256_original':hashlib.sha256(self.private).hexdigest()}]}))
    def git(self,*args):
        return subprocess.check_output(['git','-C',str(self.root),*args],stderr=subprocess.DEVNULL)
    def commit(self,data):
        (self.root/'documento.pdf').write_bytes(data);self.git('add','documento.pdf');self.git('commit','-qm','fixture')
    def test_replacing_working_copy_does_not_remove_a_restricted_history_blob(self):
        self.commit(self.private);self.commit(b'%PDF-1.4 sanitized synthetic fixture')
        self.assertEqual(module.restricted_history(self.root,'HEAD',self.catalog),1)
    def test_clean_history_passes_and_invalid_revision_is_rejected(self):
        self.commit(b'%PDF-1.4 public synthetic fixture')
        self.assertEqual(module.restricted_history(self.root,'HEAD',self.catalog),0)
        with self.assertRaises(ValueError):module.restricted_history(self.root,'--all',self.catalog)
        self.catalog.write_text(json.dumps({'arquivos':[]}))
        with self.assertRaises(ValueError):module.restricted_history(self.root,'HEAD',self.catalog)
    def test_nested_assets_and_renamed_originals_are_still_detected(self):
        folder=self.root/'src/assets/documentos';folder.mkdir(parents=True)
        (folder/'copiado.bin').write_bytes(self.private)
        self.git('add','src');self.git('commit','-qm','nested fixture')
        self.assertEqual(module.restricted_history(self.root,'HEAD',self.catalog),1)
