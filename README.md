# Scrapbook Digital

Livro digital estático para preservar as aventuras e memórias de Gustavo e Polly. A experiência mantém a direção artística aprovada de diário afetivo artesanal e usa a caligrafia personalizada V2 fornecida pelo proprietário.

Cada local ou atração visitada recebe sua própria abertura de duas páginas. A data é complementar e a fotografia é opcional.

## Executar localmente

O projeto não tem dependências de produção nem etapa de build. Como o conteúdo é carregado de JSON, abra-o por um servidor HTTP local (não diretamente por `file://`):

```powershell
npm run serve
```

Depois acesse `http://localhost:8000/`.

## Estrutura

```text
index.html                 aplicação e estrutura semântica
css/styles.css             identidade visual, responsividade e impressão
js/app.js                  carregamento, validação e renderização
data/aventuras.json        conteúdo incremental do livro
data/aventuras.schema.json contrato documental dos dados
assets/fotos/              fotografias referenciadas pelo JSON
assets/gravuras/           gravuras opcionais
fonts/                     caligrafia V2 extraída do protótipo
prototype/                 protótipo original preservado
docs/                      arquitetura e instruções editoriais
tests/                     validações automatizadas sem dependências
```

Consulte [docs/ARQUITETURA.md](docs/ARQUITETURA.md) para decisões técnicas e [docs/ADICIONAR_AVENTURA.md](docs/ADICIONAR_AVENTURA.md) para incluir novos relatos e fotografias.

## Testes

Requer Node.js 18 ou superior:

```powershell
npm test
```

O teste valida o JSON, IDs, datas, paginação, marcação de demonstração, referências de mídia e presença da fonte V2.

## GitHub Pages

O site usa apenas caminhos relativos e funciona sob `/scrapbook/`. No GitHub:

1. Abra `Settings > Pages`.
2. Em `Build and deployment`, escolha `Deploy from a branch`.
3. Selecione `main` e `/ (root)`.
4. Salve e aguarde o primeiro deployment.

URL prevista: `https://jackcaolho.github.io/scrapbook/`.

Não considere a publicação concluída até o deployment aparecer como bem-sucedido e a URL ser verificada.
