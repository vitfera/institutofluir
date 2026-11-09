import { spawnSync } from 'node:child_process';

const context = `[Pagefind ${process.platform}/${process.arch}, Node ${process.version}]`;
console.log(`${context} Iniciando a indexação.`);

try {
  // Reuse the resolver from the pinned Pagefind package, including its binary overrides.
  // Its CLI wrapper discards spawn errors and signals, which hides native crashes.
  const resolverUrl = new URL('./resolveBinary.js', import.meta.resolve('pagefind'));
  const { resolveBinaryPath } = await import(resolverUrl.href);
  const binary = resolveBinaryPath(['pagefind_extended', 'pagefind']);
  const result = spawnSync(binary, process.argv.slice(2), {
    stdio: 'inherit',
    windowsHide: true,
  });

  if (result.error) {
    console.error(`${context} Falha ao executar: ${result.error.message}`);
  } else if (result.signal) {
    console.error(`${context} Processo interrompido pelo sinal ${result.signal}.`);
  } else if (result.status !== 0) {
    console.error(`${context} Processo terminou com código ${result.status}.`);
  }
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(`${context} ${error.message}`);
  process.exitCode = 1;
}
