"""Exercise the deploy entrypoint using local fixtures and mocked transports.

No cPanel, GitHub account or network service is contacted.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

PROJECT = Path(__file__).resolve().parents[2]


class DeployTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not (PROJECT / 'scripts/deploy-rsync.sh').is_file():
            raise AssertionError('Deploy seguro ainda não implementado')
        cls.key_temp = tempfile.TemporaryDirectory(prefix='fluir-deploy-key-')
        cls.key = Path(cls.key_temp.name) / 'test-key'
        subprocess.run(['ssh-keygen', '-q', '-t', 'ed25519', '-N', '', '-f', str(cls.key)], check=True)

    @classmethod
    def tearDownClass(cls):
        cls.key_temp.cleanup()

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='fluir-deploy-test-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        (self.root / 'scripts').mkdir()
        for file in ['deploy-rsync.sh', 'validate-deploy-target.sh', 'validate-deploy-artifact.py', 'smoke-deploy.py']:
            shutil.copy2(PROJECT / 'scripts' / file, self.root / 'scripts' / file)
        self.remote = self.root / 'remote/site/staging'
        self.remote.mkdir(parents=True)
        (self.remote / '.fluir-static-deploy').write_text('fluir-static-site\n')
        self.log = self.root / 'calls.jsonl'
        self.bin = self.root / 'bin'
        self.bin.mkdir()
        self.env = {**os.environ, 'PATH': str(self.bin) + os.pathsep + os.environ['PATH'],
                    'DEPLOY_ENVIRONMENT': 'staging', 'SITE_DEPLOY_ENABLED': 'true',
                    'DEPLOY_HOST': 'staging.example.test', 'DEPLOY_USER': 'fluir', 'DEPLOY_PORT': '22',
                    'DEPLOY_PATH': str(self.remote), 'DEPLOY_URL': 'https://staging.example.test',
                    'DEPLOY_SSH_KEY': self.key.read_text(),
                    'DEPLOY_KNOWN_HOSTS': 'staging.example.test ' + self.key.with_suffix('.pub').read_text(),
                    'FLUIR_TEST_LOG': str(self.log)}
        wrapper = f'''#!{sys.executable}
import json,os,subprocess,sys
from pathlib import Path
name=Path(sys.argv[0]).name
args=sys.argv[1:]
with open(os.environ['FLUIR_TEST_LOG'],'a') as file:file.write(json.dumps({{'tool':name,'args':args}})+'\\n')
if name=='ssh':
    command=sys.stdin.read()
    result=subprocess.run(['/bin/sh','-s','--',args[-1]],input=command,text=True)
    sys.exit(result.returncode)
if name=='rsync':sys.exit(int(os.environ.get('FLUIR_TEST_RSYNC_EXIT','0')))
if name=='python3':
    if args[0].endswith('smoke-deploy.py'):sys.exit(int(os.environ.get('FLUIR_TEST_SMOKE_EXIT','0')))
    os.execv({sys.executable!r},[{sys.executable!r}]+args)
'''
        for name in ['ssh','rsync','python3']:
            file=self.bin/name
            file.write_text(wrapper)
            file.chmod(0o755)
        self.artifact('staging')

    def artifact(self, environment):
        dist=self.root/'dist'
        for path in ['index.html','projetos/index.html','transparencia/index.html']:
            file=dist/path
            file.parent.mkdir(parents=True,exist_ok=True)
            robots='index, follow' if environment=='production' else 'noindex, nofollow'
            file.write_text(f'<!doctype html><html lang="pt-BR"><head><meta name="robots" content="{robots}"></head><body><h1>Instituto Fluir</h1></body></html>')
        (dist/'pagefind').mkdir(exist_ok=True)
        for path in ['pagefind.js','pagefind-component-ui.js','pagefind-component-ui.css']:
            (dist/'pagefind'/path).write_text('/* fixture */')
        (dist/'robots.txt').write_text('User-agent: *\n' + ('Allow: /\n' if environment=='production' else 'Disallow: /\n'))

    def run_deploy(self, updates=None):
        return subprocess.run(['bash',str(self.root/'scripts/deploy-rsync.sh')],cwd=self.root,
                              env={**self.env,**(updates or {})},capture_output=True,text=True,timeout=15)

    def calls(self, tool=None):
        records=[json.loads(line) for line in self.log.read_text().splitlines()] if self.log.exists() else []
        return [record for record in records if not tool or record['tool']==tool]

    def test_success_requires_remote_guard_and_strict_transport_without_delete(self):
        result=self.run_deploy()
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertEqual(len(self.calls('ssh')),1)
        calls=self.calls('rsync')
        self.assertEqual(len(calls),1)
        args=calls[0]['args']
        self.assertFalse(any(arg.startswith('--delete') for arg in args))
        self.assertIn('--delay-updates',args)
        self.assertIn('--exclude=/.htaccess',args)
        command=args[args.index('-e')+1]
        self.assertIn('StrictHostKeyChecking=yes',command)
        self.assertIn('BatchMode=yes',command)
        self.assertIn('IdentitiesOnly=yes',command)
        self.assertNotIn('PRIVATE KEY',result.stdout+result.stderr+json.dumps(self.calls()))
        key_index=self.calls('ssh')[0]['args'].index('-i')+1
        self.assertFalse(Path(self.calls('ssh')[0]['args'][key_index]).exists(),'Chave temporária não removida')
        self.assertTrue(any(call['args'][0].endswith('smoke-deploy.py') for call in self.calls('python3')))

    def test_deploy_is_disabled_unless_explicitly_enabled(self):
        result=self.run_deploy({'SITE_DEPLOY_ENABLED':'false'})
        self.assertNotEqual(result.returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_rejects_missing_configuration_without_contacting_transport(self):
        for name in ['DEPLOY_HOST','DEPLOY_USER','DEPLOY_PATH','DEPLOY_URL','DEPLOY_SSH_KEY','DEPLOY_KNOWN_HOSTS']:
            with self.subTest(name=name):
                self.assertNotEqual(self.run_deploy({name:''}).returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_rejects_unsafe_paths(self):
        for path in ['/','/home','/home/fluir','~','/home/fluir/../public_html','/home/fluir/site;touch-x','/home/fluir/site name','//home/fluir/site','/home/fluir/./site','/home/fluir/site/']:
            with self.subTest(path=path):
                self.assertNotEqual(self.run_deploy({'DEPLOY_PATH':path}).returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_rejects_unsafe_host_user_port_and_url(self):
        for config in [{'DEPLOY_HOST':'-oProxyCommand=bad'},{'DEPLOY_USER':'root;bad'},{'DEPLOY_PORT':'0'},{'DEPLOY_PORT':'65536'},{'DEPLOY_PORT':'22;bad'},{'DEPLOY_URL':'http://staging.example.test'},{'DEPLOY_URL':'https://user:secret@staging.example.test'}]:
            with self.subTest(config=config):self.assertNotEqual(self.run_deploy(config).returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_requires_a_matching_known_host(self):
        result=self.run_deploy({'DEPLOY_KNOWN_HOSTS':'different.example.test '+self.key.with_suffix('.pub').read_text()})
        self.assertNotEqual(result.returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_requires_unencrypted_valid_private_key(self):
        self.assertNotEqual(self.run_deploy({'DEPLOY_SSH_KEY':'not a private key'}).returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_requires_preexisting_exact_sentinel_and_never_creates_it(self):
        sentinel=self.remote/'.fluir-static-deploy'
        sentinel.unlink()
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertFalse(sentinel.exists())
        sentinel.write_text('wrong-site\n')
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertEqual(self.calls('rsync'),[])

    def test_rejects_wordpress_targets(self):
        for name in ['wp-config.php','wp-admin','wp-content']:
            file=self.remote/name
            file.touch()
            with self.subTest(name=name):self.assertNotEqual(self.run_deploy().returncode,0)
            file.unlink()
        self.assertEqual(self.calls('rsync'),[])

    def test_rejects_symlinked_target_and_sentinel(self):
        linked=self.remote.parent/'linked'
        linked.symlink_to(self.remote,target_is_directory=True)
        self.assertNotEqual(self.run_deploy({'DEPLOY_PATH':str(linked)}).returncode,0)
        sentinel=self.remote/'.fluir-static-deploy'
        sentinel.rename(self.remote/'sentinel-real')
        sentinel.symlink_to(self.remote/'sentinel-real')
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertEqual(self.calls('rsync'),[])

    def test_rejects_symlinks_inside_remote_tree(self):
        (self.remote/'images').symlink_to(self.root/'dist',target_is_directory=True)
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertEqual(self.calls('rsync'),[])

    def test_rejects_raw_files_or_symlinks_in_artifact(self):
        file=self.root/'dist/wp-config.php'
        file.write_text('private fixture')
        self.assertNotEqual(self.run_deploy().returncode,0)
        file.unlink()
        (self.root/'dist/file.txt').symlink_to(self.key)
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_staging_requires_nonindexable_artifact(self):
        self.artifact('production')
        self.assertNotEqual(self.run_deploy().returncode,0)
        self.assertEqual(self.calls('ssh'),[])

    def test_production_requires_cutover_approval_reference_and_matching_build(self):
        self.assertNotEqual(self.run_deploy({'DEPLOY_ENVIRONMENT':'production'}).returncode,0)
        self.assertEqual(self.calls('ssh'),[])
        self.artifact('production')
        result=self.run_deploy({'DEPLOY_ENVIRONMENT':'production','PRODUCTION_CUTOVER_APPROVED':'true','DEPLOY_APPROVAL_REF':'migration-2026-11-06'})
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertNotIn('--exclude=/.htaccess',self.calls('rsync')[0]['args'])

    def test_transport_failure_cannot_report_success_or_run_http_check(self):
        result=self.run_deploy({'FLUIR_TEST_RSYNC_EXIT':'23'})
        self.assertNotEqual(result.returncode,0)
        self.assertNotIn('concluído',result.stdout)
        self.assertFalse(any(call['args'][0].endswith('smoke-deploy.py') for call in self.calls('python3')))

    def test_http_failure_cannot_report_success(self):
        result=self.run_deploy({'FLUIR_TEST_SMOKE_EXIT':'1'})
        self.assertNotEqual(result.returncode,0)
        self.assertNotIn('concluído',result.stdout)


if __name__=='__main__':unittest.main()
