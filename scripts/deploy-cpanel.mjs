import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const repository = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
process.chdir(repository);

const args = process.argv.slice(2);
const buildOnly = args.length === 1 && args[0] === '--build-only';
const productionOrigin = 'https://institutofluir.org.br';

function run(command, parameters, env = process.env) {
  execFileSync(command, parameters, { stdio: 'inherit', env });
}

function validateDestination(destination) {
  const account = realpathSync(homedir());
  if (!destination || !isAbsolute(destination) || resolve(destination) !== destination ||
      destination === account || account.startsWith(destination + sep) || destination === resolve('/') ||
      destination === repository || repository.startsWith(destination + sep) ||
      destination.startsWith(repository + sep)) {
    throw new Error('Use em DEPLOYPATH o caminho absoluto da raiz dedicada ao Fluir, fora do clone.');
  }
  run('/bin/sh', ['scripts/validate-deploy-target.sh', destination]);
}

function currentCommit() {
  return execFileSync('git', ['rev-parse', '--verify', 'HEAD'], { encoding: 'utf8' }).trim();
}

function main() {
  if (args.length && !buildOnly) throw new Error('Opção inválida. Use --build-only ou execute sem argumentos.');

  const config = existsSync('.env') ? parseEnv(readFileSync('.env', 'utf8')) : {};
  const environment = config.DEPLOY_ENVIRONMENT || 'staging';
  if (!['staging', 'production'].includes(environment)) throw new Error('DEPLOY_ENVIRONMENT inválido.');

  const destination = config.DEPLOYPATH;
  let revision;
  if (!buildOnly) {
    if (config.SITE_DEPLOY_ENABLED !== 'true') throw new Error('Deploy desabilitado no .env do clone.');
    const site = URL.parse(config.SITE_URL ?? '');
    if (!site || site.protocol !== 'https:' || site.username || site.password ||
        site.pathname !== '/' || site.search || site.hash) {
      throw new Error('Configure SITE_URL com a origem HTTPS do domínio.');
    }
    if (environment === 'production' && site.origin !== productionOrigin) {
      throw new Error('SITE_URL de produção deve corresponder ao domínio canônico do Instituto Fluir.');
    }
    if (environment === 'staging' && ['institutofluir.org.br', 'www.institutofluir.org.br'].includes(site.hostname)) {
      throw new Error('O domínio de produção não pode ser usado em staging.');
    }

    revision = currentCommit();
    if (environment === 'production' && config.DEPLOY_APPROVED_COMMIT !== revision) {
      throw new Error('Informe em DEPLOY_APPROVED_COMMIT o hash completo aprovado para produção.');
    }
    validateDestination(destination);
    execFileSync('rsync', ['--version'], { stdio: 'ignore' });
  }

  mkdirSync('.cache', { recursive: true });
  const lock = '.cache/cpanel-build.lock';
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Já existe um build do cPanel em execução neste clone.');
    throw error;
  }

  try {
    const buildEnv = {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      PUBLIC_SITE_ENV: environment,
      ROLLDOWN_WORKER_THREADS: '1',
      TOKIO_WORKER_THREADS: '1',
      RAYON_NUM_THREADS: '1',
    };
    run('npm', ['ci', '--include=dev', '--engine-strict'], buildEnv);
    run('npm', ['run', 'build'], buildEnv);
    run('npm', ['run', 'verify:build'], buildEnv);
    run('python3', ['scripts/validate-deploy-artifact.py', environment]);

    if (buildOnly) return;
    if (currentCommit() !== revision) throw new Error('O commit do clone mudou durante o build.');
    validateDestination(destination);
    const options = ['--archive', '--delay-updates', '--safe-links', '--exclude=/.fluir-static-deploy'];
    if (environment === 'staging') options.push('--exclude=/.htaccess');
    run('rsync', [...options, '--', 'dist/', destination + sep]);
    console.log('Arquivos estáticos do Instituto Fluir sincronizados.');
  } finally {
    rmdirSync(lock);
  }
}

try {
  main();
} catch (error) {
  console.error(`Operação do cPanel interrompida: ${error.message}`);
  process.exitCode = 1;
}
