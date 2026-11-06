# Medições locais de performance

Data: 06/11/2026. Chrome headless, loopback HTTP, sem limitação de rede/CPU.
As medições usam Navigation/Resource Timing e observadores de LCP/CLS do
navegador. Não são Lighthouse, CrUX ou Core Web Vitals de usuários reais.

## Rodada final

Fonte: `.cache/qa/2026-11-06/2026-11-06T06-45-15-783Z/audit.json`.
Build de 23 HTMLs, 21 rotas do sitemap, nenhuma requisição externa e nenhuma
requisição de fonte externa.

| Primeira carga da home | Valor observado |
| --- | --- |
| DOMContentLoaded | 87,3 ms |
| Load | 90,8 ms |
| LCP local observado | 100 ms |
| CLS observado | 0 |
| HTML transferido | 4.738 bytes |
| Recursos transferidos | 59.896 bytes |
| Total transferido | 64.634 bytes |
| HTML decodificado | 16.724 bytes |
| Recursos decodificados | 256.423 bytes |

O ícone agora usa o PNG do Instituto e não gera o 404 observado inicialmente.
Na rodada final, o maior Load das páginas medidas foi 90,8 ms, o maior LCP
observado foi 100 ms e o maior CLS foi zero. A mesma ressalva de localhost e
cache abaixo se aplica; a diferença entre rodadas não prova ganho de
performance em produção.

O build permanece abaixo de 300 KB decodificados na primeira carga medida.
Não houve falha de rede; a única resposta de erro foi a URL 404 intencional.

## Rodada inicial

Fonte: `.cache/qa/2026-11-06/2026-11-06T06-17-18-281Z/audit.json`.
As rotas reutilizam o mesmo contexto; depois da primeira carga existe cache.

| Medida da primeira carga da home | Valor observado |
| --- | --- |
| DOMContentLoaded | 54,5 ms |
| Load | 105,1 ms |
| LCP local observado | 152 ms |
| CLS observado | 0 |
| HTML transferido | 4.661 bytes |
| Recursos transferidos | 62.078 bytes |
| HTML decodificado | 16.467 bytes |
| Recursos decodificados | 257.258 bytes |

O total inclui a resposta 404 de favicon, identificada no QA. A primeira carga
registrou cinco recursos; nenhum foi buscado em serviço externo. Não houve
requisições externas de fontes. O JavaScript da interface Pagefind respondeu
por 41.126 bytes transferidos e 184.026 bytes decodificados; o índice não foi
baixado nessa carga inicial sem pesquisa.

No conjunto das páginas medidas, o maior Load foi 105,1 ms e o maior LCP
observado foi 152 ms. Esses valores rápidos refletem localhost e não estimam
a latência de cPanel, rede móvel ou hardware de visitantes.

## Orçamentos e limites

Os assets iniciais medidos ficaram abaixo de 300 KB decodificados no total.
Esse valor é um registro da versão testada, não uma garantia futura. O JSON
preserva tamanhos e URLs por recurso para comparação nas próximas versões.
Imagens de notícias e PDFs em rascunho não entram no build público, portanto
esse resultado não mede o peso de uma futura publicação desses conteúdos.

Depois da configuração de staging, repetir em rede móvel simulada, conferir
cache/compressão HTTP real e medir notícias com imagens já aprovadas. O
desempenho de produção e dados de campo ainda não foram medidos.
