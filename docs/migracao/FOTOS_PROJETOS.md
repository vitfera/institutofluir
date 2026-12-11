# Fotos dos projetos — seleção local

Data de recebimento e tratamento: 17/11/2026.

O responsável forneceu a pasta `fotos/` e autorizou aproveitar os registros.
Foram conferidos 18 JPEGs e selecionadas seis fotos de Raias do Amanhã e seis
de Laço Azul, priorizando atividades e enquadramentos diferentes. Os originais
permanecem intactos e ignorados no Git. O contexto Docker já usa lista permitida
de fontes e exclui `fotos/`.

As fotos foram tratadas inicialmente no acervo compartilhado. As cópias usadas
por projetos ficam em `src/assets/projetos/`, com URLs em `/imagens/projetos/`. Cada foto tem WebP de até 1600 px e
miniatura de 640 px, com orientação aplicada e sem EXIF, GPS, XMP, IPTC ou
perfil ICC.
Os 37,324,469 bytes dos originais selecionados deram origem a
4,310,698 bytes nas 24 versões WebP (grande e miniatura).

Raias recebe capa e galeria próprias; sua capa também é a foto principal da
home, por referência ao slug do projeto em `homeHeroSources`. A foto de apoio
vem da capa cadastrada no projeto Festival das Minas.

A capa e a galeria do Laço Azul passaram ao build estático com a aprovação
editorial de 10/12/2026. As fotos do acervo não comprovam a execução da programação
prevista para 2027.

## Arquivos selecionados

Caminhos de destino relativos a `src/assets/projetos/`. Cada arquivo da tabela
possui também uma versão com sufixo `-640.webp`.

| Projeto | Original em fotos/ | WebP | Dimensões |
| --- | --- | --- | --- |
| Raias do Amanhã | raias/342A3368.jpg | raias-do-amanha-natacao.webp | 1600 × 1067 |
| Raias do Amanhã | raias/342A2427.jpg | raias-do-amanha-orientacao.webp | 1600 × 1067 |
| Raias do Amanhã | raias/342A3045.jpg | raias-do-amanha-flutuadores.webp | 1600 × 1067 |
| Raias do Amanhã | raias/342A3241.jpg | raias-do-amanha-preparacao.webp | 1600 × 1067 |
| Raias do Amanhã | raias/342A2341.jpg | raias-do-amanha-aula.webp | 1067 × 1600 |
| Raias do Amanhã | raias/DJI_20261105111655_0026_D.jpg | raias-do-amanha-vista-aerea.webp | 1200 × 1600 |
| Laço Azul | laço azul/IMG_4391.JPG | laco-azul-encontro.webp | 1600 × 1067 |
| Laço Azul | laço azul/IMG_3906.JPG | laco-azul-culinaria.webp | 1600 × 1067 |
| Laço Azul | laço azul/IMG_4166.JPG | laco-azul-palco.webp | 1600 × 1067 |
| Laço Azul | laço azul/IMG_4275.JPG | laco-azul-passeio.webp | 1067 × 1600 |
| Laço Azul | laço azul/IMG_3778.JPG | laco-azul-pintura.webp | 1067 × 1600 |
| Laço Azul | laço azul/IMG_4853.JPG | laco-azul-entrada.webp | 1067 × 1600 |

A execução e os resultados dos testes ficam no plano local e no status do
projeto. A aplicação não depende da pasta original para rodar ou gerar `dist/`.

## Atualização do Festival das Minas em 11/12/2026

A roda de conversa é a nova capa do projeto e a foto de apoio na home. A galeria
usa a mesma disposição de seis fotos do Raias do Amanhã. As fotos foram
selecionadas em `fotos/festival das minas/` e convertidas em WebP de 1600 × 1067
com miniaturas de 640 px. Os originais continuam na pasta ignorada pelo Git.

| Original | WebP em `src/assets/projetos/` |
| --- | --- |
| `@fotocomalma_-7567.jpg` | `festival-das-minas-roda-de-conversa.webp` |
| `@fotocomalma_-7320.jpg` | `festival-das-minas-oficina.webp` |
| `@fotocomalma_-8888.jpg` | `festival-das-minas-show.webp` |
| `@fotocomalma_-0104.jpg` | `festival-das-minas-feira-noturna.webp` |
| `@fotocomalma_-6748.jpg` | `festival-das-minas-mesa-de-conversa.webp` |
| `@fotocomalma_-9608.jpg` | `festival-das-minas-area-infantil.webp` |
