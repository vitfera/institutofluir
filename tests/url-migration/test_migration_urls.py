import importlib.util
from pathlib import Path
import tempfile
import unittest

SCRIPT=Path(__file__).resolve().parents[2]/'scripts/migration-urls.py'

class MigrationUrlsTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue(SCRIPT.exists(), 'Ferramenta de migração ainda não implementada')
        spec=importlib.util.spec_from_file_location('migration_urls',SCRIPT)
        self.m=importlib.util.module_from_spec(spec);spec.loader.exec_module(self.m)
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        (self.root/'dist/destino').mkdir(parents=True)
        (self.root/'dist/destino/index.html').write_text('<html><h1>Destino</h1></html>')

    def row(self,source='/antiga/',target='/destino/'):
        return {'url_antiga':source,'url_nova':target,'aprovado':'sim','aprovado_por':'Revisor de teste','aprovado_em':'2026-11-06'}

    def test_tender_post_targets_its_document_and_cannot_receive_a_news_redirect(self):
        folder=self.root/'src/content/noticias';folder.mkdir(parents=True)
        (folder/'cotacao.md').write_text('---\ntitle: "Cotação"\ndraft: false\neditorialType: "edital"\nsourceUrl: "https://institutofluir.org.br/edital/cotacao/"\npublicDocumentIds: ["cotacao"]\n---\n')
        candidate=self.m.collect_candidates(self.root)[0]
        self.assertEqual(candidate['url_nova'],'https://institutofluir.org.br/documentos/cotacao/')
        self.assertEqual(candidate['tipo'],'edital')
        target=self.root/'dist/noticias/cotacao';target.mkdir(parents=True)
        (target/'index.html').write_text('artefato indevido')
        with self.assertRaises(ValueError):
            self.m.validate_redirects([self.row(target='/noticias/cotacao/')],self.root)

    def test_generates_only_explicitly_approved_destinations_in_dist(self):
        rows=[self.row(),{**self.row('/pendente/'),'aprovado':'nao'}]
        rules=self.m.validate_redirects(rows,self.root)
        self.assertEqual(rules,[('/antiga/','/destino/')])
        text=self.m.render_htaccess(rules)
        self.assertIn('R=301,L,NE',text)
        self.assertNotIn('pendente',text)

    def test_rejects_external_urls_traversal_and_configuration_injection(self):
        for source in ['https://externo.test/a/','//externo.test/a/','/x/../a/','/%252e%252e/a/','/a/\nRewriteRule x y','/a\\b/','/a/?token=x']:
            with self.subTest(source=source),self.assertRaises(ValueError):self.m.validate_redirects([self.row(source)],self.root)
        for target in ['https://externo.test/','//externo.test/','/../destino/','/destino/#bad\nrule']:
            with self.subTest(target=target),self.assertRaises(ValueError):self.m.validate_redirects([self.row(target=target)],self.root)

    def test_rejects_duplicates_loops_and_missing_destinations(self):
        (self.root/'dist/a').mkdir();(self.root/'dist/a/index.html').write_text('a')
        (self.root/'dist/b').mkdir();(self.root/'dist/b/index.html').write_text('b')
        for rows in [[self.row(),self.row()],[self.row('/a/','/b/'),self.row('/b/','/a/')],[self.row(target='/ausente/')],[self.row('/destino/','/destino/')]]:
            with self.assertRaises(ValueError):self.m.validate_redirects(rows,self.root)

    def test_rejects_draft_destinations_even_if_a_file_was_left_in_dist(self):
        folder=self.root/'src/content/noticias';folder.mkdir(parents=True)
        (folder/'rascunho.md').write_text('---\ntitle: "Rascunho"\ndraft: true\n---\n')
        target=self.root/'dist/noticias/rascunho';target.mkdir(parents=True)
        (target/'index.html').write_text('artefato indevido')
        with self.assertRaisesRegex(ValueError,'rascunho'):
            self.m.validate_redirects([self.row(target='/noticias/rascunho/')],self.root)

    def test_never_redirects_legacy_registration_paths(self):
        for path in ['/projeto-raias-do-amanha/','/festival-das-minas-2026/','/festival-das-minas-2026']:
            with self.assertRaisesRegex(ValueError,'formulário'):
                self.m.validate_redirects([self.row(path)],self.root)

    def test_rejects_draft_partnership_even_with_a_residual_artifact(self):
        folder=self.root/'src/content/parcerias';folder.mkdir(parents=True)
        (folder/'pendente.md').write_text('---\ntitle: "Parceria em revisão"\ndraft: true\n---\n')
        target=self.root/'dist/transparencia/parcerias/pendente';target.mkdir(parents=True)
        (target/'index.html').write_text('artefato residual')
        with self.assertRaisesRegex(ValueError,'rascunho'):
            self.m.validate_redirects([self.row(target='/transparencia/parcerias/pendente/')],self.root)

    def test_draft_document_cannot_use_an_alternative_public_file_path(self):
        folder=self.root/'src/content/documentos';folder.mkdir(parents=True)
        (folder/'pendente.md').write_text('---\ntitle: "Pendente"\ndraft: true\nfile: "/documentos-publicos/2025/arquivo.pdf"\n---\n')
        target=self.root/'dist/documentos-publicos/2025';target.mkdir(parents=True)
        (target/'arquivo.pdf').write_bytes(b'%PDF-1.7\nfixture')
        with self.assertRaisesRegex(ValueError,'rascunho'):
            self.m.validate_redirects([self.row(target='/documentos-publicos/2025/arquivo.pdf')],self.root)

    def test_project_paths_without_final_slash_cannot_redirect_to_news(self):
        for slug in ['raias-do-amanha','festival-das-minas']:
            target=self.root/'dist/noticias'/slug;target.mkdir(parents=True)
            (target/'index.html').write_text('notícia sintética')
            with self.subTest(slug=slug),self.assertRaisesRegex(ValueError,'projeto'):
                self.m.validate_redirects([self.row(f'/projetos/{slug}',f'/noticias/{slug}/')],self.root)

    def test_rejects_symlinked_dist_and_output_outside_review_folder(self):
        (self.root/'dist/linked').symlink_to(self.root/'dist/destino',target_is_directory=True)
        with self.assertRaisesRegex(ValueError,'simbólico'):
            self.m.validate_redirects([self.row(target='/linked/')],self.root)
        with self.assertRaises(ValueError):self.m.write_review_file(self.root,self.root/'public/.htaccess','test')

    def test_consolidation_preserves_projects_and_explains_conflicts(self):
        candidates=[{'url_antiga':'https://institutofluir.org.br/projetos/raias-do-amanha/','url_nova':'https://institutofluir.org.br/noticias/raias-do-amanha/','tipo':'noticia','titulo':'Notícia','origem':'referência','draft':True},
                    {'url_antiga':'https://institutofluir.org.br/projetos/raias-do-amanha/','url_nova':'https://institutofluir.org.br/projetos/raias-do-amanha/','tipo':'projeto','titulo':'Projeto','origem':'coleção','draft':False}]
        rows=self.m.consolidate(candidates,self.root)
        self.assertEqual(len(rows),1)
        self.assertEqual(rows[0]['url_nova'],'https://institutofluir.org.br/projetos/raias-do-amanha/')
        self.assertEqual(rows[0]['revisao'],'preservar-projeto')
        self.assertIn('conflito',rows[0]['observacoes'].lower())

    def test_fragment_requires_an_anchor_and_approval_requires_a_person_and_date(self):
        with self.assertRaisesRegex(ValueError,'Âncora'):
            self.m.validate_redirects([self.row(target='/destino/#ausente')],self.root)
        for key,value in [('aprovado_por',' '),('aprovado_em','2026-02-31')]:
            with self.assertRaises(ValueError):self.m.validate_redirects([{**self.row(),key:value}],self.root)

    def test_registration_path_without_trailing_slash_stays_retained_in_inventory(self):
        rows=self.m.consolidate([{'url_antiga':'https://institutofluir.org.br/festival-das-minas-2026','url_nova':'https://institutofluir.org.br/projetos/festival-das-minas/','tipo':'pagina','origem':'proposta'}],self.root)
        self.assertEqual(rows[0]['revisao'],'retido-formulario')

if __name__=='__main__':unittest.main()
