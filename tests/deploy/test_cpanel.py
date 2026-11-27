"""Exercise the cPanel entrypoint against temporary directories and a build fixture."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

PROJECT = Path(__file__).resolve().parents[2]


class CpanelDeployTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix='fluir-cpanel-test-')
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name).resolve()
        self.repo = root / 'repository'
        (self.repo / 'scripts').mkdir(parents=True)
        for name in ['deploy-cpanel.mjs', 'validate-deploy-target.sh', 'validate-deploy-artifact.py']:
            shutil.copy2(PROJECT / 'scripts' / name, self.repo / 'scripts' / name)

        self.target = root / 'site'
        self.target.mkdir()
        (self.target / '.fluir-static-deploy').write_text('fluir-static-site\n')
        (self.target / '.htaccess').write_text('# proteção da hospedagem\n')
        (self.target / 'previous.txt').write_text('release anterior')

        for command in [
            ['git', 'init', '-q', '-b', 'main'],
            ['git', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test',
             '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'Fixture', '--allow-empty'],
        ]:
            subprocess.run(command, cwd=self.repo, check=True)

        bin_dir = root / 'bin'
        bin_dir.mkdir()
        npm = bin_dir / 'npm'
        npm.write_text('''#!/bin/sh
set -eu
printf '%s %s %s %s %s\n' "$*" "$PUBLIC_SITE_ENV" "$ROLLDOWN_WORKER_THREADS" "$TOKIO_WORKER_THREADS" "$RAYON_NUM_THREADS" >> calls
if [ "$*" = 'run build' ]; then
  [ "${FAIL_BUILD:-0}" = 0 ] || exit 3
  case "$PUBLIC_SITE_ENV" in
    staging) robots='noindex, nofollow'; directive='Disallow: /' ;;
    production) robots='index, follow'; directive='Allow: /' ;;
    *) exit 1 ;;
  esac
  mkdir -p dist/projetos dist/transparencia dist/pagefind
  for file in index.html projetos/index.html transparencia/index.html; do
    printf '<meta name="robots" content="%s">' "$robots" > "dist/$file"
  done
  printf 'User-agent: *\n%s\n' "$directive" > dist/robots.txt
  printf '# gerado no build\n' > dist/.htaccess
  for file in pagefind.js pagefind-component-ui.js pagefind-component-ui.css; do
    printf '/* fixture */' > "dist/pagefind/$file"
  done
  if [ "${INVALID_ARTIFACT:-0}" = 1 ]; then touch dist/wp-config.php; fi
fi
''')
        npm.chmod(0o755)
        self.env = {**os.environ, 'PATH': str(bin_dir) + os.pathsep + os.environ['PATH']}
        self.config = {
            'SITE_DEPLOY_ENABLED': 'true',
            'SITE_URL': 'https://staging.example.test',
            'DEPLOYPATH': str(self.target),
        }

    def deploy(self, *args, **updates):
        (self.repo / '.env').write_text(''.join(f'{key}={value}\n' for key, value in self.config.items()))
        return subprocess.run(['node', str(self.repo / 'scripts/deploy-cpanel.mjs'), *args],
                              env={**self.env, **updates}, capture_output=True, text=True, timeout=20)

    def test_staging_copies_the_verified_build_and_keeps_existing_files(self):
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('noindex, nofollow', (self.target / 'index.html').read_text())
        self.assertTrue((self.target / 'pagefind/pagefind.js').is_file())
        self.assertEqual((self.target / '.htaccess').read_text(), '# proteção da hospedagem\n')
        self.assertTrue((self.target / 'previous.txt').is_file())
        self.assertFalse((self.target / '.env').exists())
        self.assertEqual((self.repo / 'calls').read_text().splitlines(), [
            'ci --include=dev --engine-strict staging 1 1 1',
            'run build staging 1 1 1',
            'run verify:build staging 1 1 1',
        ])

    def test_build_only_runs_without_publication_configuration(self):
        self.config.clear()
        result = self.deploy('--build-only')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue((self.repo / 'dist/pagefind/pagefind.js').is_file())
        self.assertFalse((self.target / 'index.html').exists())

    def test_rejects_deploy_to_another_site_or_clone(self):
        for name in ['.conecta-static-site', 'wp-config.php', '.git']:
            with self.subTest(name=name):
                path = self.target / name
                path.touch()
                self.assertNotEqual(self.deploy().returncode, 0)
                path.unlink()
        (self.target / '.fluir-static-deploy').unlink()
        self.assertNotEqual(self.deploy().returncode, 0)
        self.config['DEPLOYPATH'] = str(self.repo / 'dist')
        self.assertNotEqual(self.deploy().returncode, 0)
        self.assertFalse((self.repo / 'calls').exists())

    def test_production_requires_an_explicitly_approved_revision(self):
        self.config.update(SITE_URL='https://institutofluir.org.br', DEPLOY_ENVIRONMENT='production')
        self.assertNotEqual(self.deploy().returncode, 0)
        self.assertFalse((self.repo / 'calls').exists())
        self.config['DEPLOY_APPROVED_COMMIT'] = subprocess.check_output(
            ['git', 'rev-parse', 'HEAD'], cwd=self.repo, text=True).strip()
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('index, follow', (self.target / 'index.html').read_text())
        self.assertIn('Allow: /', (self.target / 'robots.txt').read_text())

    def test_build_failure_or_invalid_artifact_leaves_site_untouched(self):
        for failure in ['FAIL_BUILD', 'INVALID_ARTIFACT']:
            with self.subTest(failure=failure):
                self.assertNotEqual(self.deploy(**{failure: '1'}).returncode, 0)
                self.assertFalse((self.target / 'index.html').exists())
                self.assertFalse((self.repo / '.cache/cpanel-build.lock').exists())
