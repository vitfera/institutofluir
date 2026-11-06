import importlib.util
import io
from pathlib import Path
import types
import unittest
from unittest.mock import patch
from urllib.request import Request

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('fluir_smoke',ROOT/'scripts/smoke-deploy.py')
smoke=importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


class Response(io.BytesIO):
    def __init__(self,data,mime='text/javascript',status=200,url='https://staging.example.test/pagefind/pagefind.js'):
        super().__init__(data)
        self.headers={'Content-Type':mime}
        self.status=status
        self.url=url


class SmokeTests(unittest.TestCase):
    def test_redirect_never_forwards_basic_credentials_to_other_origin_or_http(self):
        self.assertTrue(hasattr(smoke,'StrictRedirects'),'Proteção contra redirect de credenciais ainda ausente')
        redirect=smoke.StrictRedirects('https://staging.example.test/')
        request=Request('https://staging.example.test/',headers={'Authorization':'Basic synthetic-fixture'})
        for target in ['https://external.example.test/','http://staging.example.test/']:
            with self.subTest(target=target),self.assertRaises(ValueError):
                redirect.redirect_request(request,None,302,'Found',{},target)
        safe=redirect.redirect_request(request,None,302,'Found',{},'https://staging.example.test/projetos/')
        self.assertEqual(safe.full_url,'https://staging.example.test/projetos/')

    def test_http_200_with_html_in_place_of_javascript_is_not_success(self):
        opener=types.SimpleNamespace(open=lambda *args,**kwargs:Response(b'<html>Erro</html>','text/html'))
        with patch.object(smoke,'build_opener',return_value=opener):
            with self.assertRaises(ValueError):
                smoke.fetch('https://staging.example.test/','/pagefind/pagefind.js',{})

    def test_nonempty_expected_resource_is_accepted_and_empty_or_large_response_rejected(self):
        for data,valid in [(b'export const fixture = true;',True),(b'',False),(b'x'*(25*1024*1024+1),False)]:
            opener=types.SimpleNamespace(open=lambda *args,**kwargs:Response(data))
            with self.subTest(valid=valid),patch.object(smoke,'build_opener',return_value=opener):
                if valid:self.assertEqual(smoke.fetch('https://staging.example.test/','/pagefind/pagefind.js',{}),data)
                else:
                    with self.assertRaises(ValueError):smoke.fetch('https://staging.example.test/','/pagefind/pagefind.js',{})


if __name__=='__main__':unittest.main()
