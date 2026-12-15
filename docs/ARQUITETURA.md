# Arquitetura do Scrapbook Digital

## Objetivo

O projeto é um site estático, sem backend e sem dependências externas de execução. Essa escolha reduz manutenção, preserva o conteúdo por longo prazo e permite publicação direta no GitHub Pages sob o caminho `/scrapbook/`.

## Camadas

- `data/aventuras.json` é a fonte editorial. Cada item registra uma visita a um local ou atração, com ID independente da data e exatamente duas páginas. Registros da mesma data podem apontar para o ID que guarda essa informação em `dataDoRegistro`.
- `js/app.js` valida os campos essenciais, calcula a numeração e cria capa, índice, apresentação, aventuras e contracapa.
- `css/styles.css` contém a direção artística, a simulação discreta de livro, os modos responsivos e a folha de impressão A4.
- `index.html` mantém somente a estrutura da aplicação e seus controles acessíveis.
- `assets/` e `fonts/` guardam recursos locais; não existem URLs absolutas ou CDN.

## Paginação

A capa não recebe número. A abertura seguinte contém o índice à esquerda e a apresentação na página 1 à direita. A primeira aventura ocupa as páginas 2–3; as seguintes recebem 4–5, 6–7 e assim por diante. A numeração é calculada pela ordem do JSON, portanto aventuras já impressas não devem ser reordenadas sem aprovação.

Cada aventura é renderizada como um `article.spread` com duas `section.page`. No desktop as páginas aparecem abertas lado a lado. Em telas estreitas elas ficam empilhadas, mas continuam pertencendo à mesma abertura e à mesma etapa de navegação.

## Caligrafia V2

`fonts/DiarioManuscritoV2.ttf` guarda a fonte original extraída do protótipo. O site carrega `fonts/DiarioManuscritoV2-ft.ttf`, com um retoque apenas no desenho de **f** e **t** minúsculos e de suas variantes. As larguras e as regras de alternância `calt` seguem as da fonte original. O script `scripts/retocar-caligrafia.py` reproduz o retoque com FontTools.

O protótipo de origem permanece intacto em `prototype/Scrapbook_Digital.html`. Ele não é carregado pela aplicação e existe apenas como referência verificável.

## Impressão

O modo `@media print` usa `@page { size: A4 portrait; margin: 0 }`. Cada `.page` mede 210 × 297 mm e recebe uma quebra após si. Capas e controles de tela ficam fora da impressão. Quando a composição prevê fotografia, a impressão deixa uma área de 150 × 100 mm para colagem posterior.

Margens de encadernação: 25 mm no lado interno e 18 mm no externo. As especificações físicas continuam provisórias até validação com a gráfica.

## Decisões e limites atuais

- Não há editor visual; a inclusão é feita por JSON e arquivos de mídia.
- A divisão do relato entre página esquerda e direita é editorial, não automática, para evitar overflow imprevisível.
- Gravuras opcionais são renderizadas ao fim da página esquerda. A composição de cada abertura deve ser conferida com seu texto e suas imagens.
- A impressão progressiva no verso de folhas com foto colada permanece sem solução e depende de validação da gráfica.
- O título definitivo e o acabamento final da capa continuam pendentes.
