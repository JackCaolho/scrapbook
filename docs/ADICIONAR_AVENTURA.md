# Como adicionar uma aventura

## 1. Prepare a fotografia, se houver

Coloque a imagem otimizada em `assets/fotos/`. Prefira JPEG para fotografias e um nome estável em minúsculas, sem espaços, por exemplo:

```text
assets/fotos/2026-04-trilha-da-serra.jpg
```

Mantenha a fotografia original fora do repositório se ela não estiver autorizada para publicação. Não adicione amostras privadas de caligrafia.

## 2. Acrescente o item ao JSON

Edite `data/aventuras.json` e adicione o novo objeto **no fim** de `aventuras`. Não altere IDs ou a ordem de aventuras já impressas.

Use como título o nome do lugar ou da atração. Uma data pode ter vários registros, inclusive dentro do mesmo prédio. Cada nova visita pode ter seu próprio ID. Preserve o jeito informal de contar o passeio e divida o relato conforme o conteúdo. As páginas podem ter texto curto ou ficar parcialmente vazias.

```json
{
  "id": "identificador-estavel-da-aventura",
  "demonstracao": false,
  "titulo": "Título fornecido pelo autor",
  "data": "2026-04-18",
  "local": "Local fornecido pelo autor",
  "resumoIndice": "Resumo editorial curto.",
  "relato": {
    "paginaEsquerda": [
      "Primeiro parágrafo do relato real."
    ],
    "paginaDireita": [
      "Continuação do relato real."
    ]
  },
  "foto": {
    "src": "assets/fotos/2026-04-trilha-da-serra.jpg",
    "alt": "Descrição objetiva da fotografia para leitores de tela.",
    "legenda": "Legenda opcional fornecida ou aprovada."
  },
  "composicao": {
    "foto": "fim",
    "gravuras": []
  },
  "nota": "Nota opcional e aprovada."
}
```

Use `"inicio"` para colocar a foto na página esquerda ou `"fim"` para colocá-la na página direita. O relato deve ser dividido editorialmente entre as duas listas; o motor nunca inventa ou resume texto.

Para uma fotografia em retrato, inclua `"orientacao": "vertical"` dentro de `foto`. Na tela, o livro respeita o enquadramento do arquivo. Na impressão, a reserva para colar a foto mede 10 × 15 cm e acompanha a orientação. Um registro com data e fotografia fornecidas pode ter as duas listas de parágrafos vazias até chegar o relato.

Use `"data": null` enquanto a data estiver pendente. Para compartilhar a data de outro registro, use `"data": null` e `"dataDoRegistro": "002"`. Preencha a data diretamente no registro referenciado. Se não houver intenção de adicionar foto, omita `foto` e `composicao.foto`. Para reservar o espaço, use `"src": null` junto à posição escolhida. Para destacar uma fala com a mesma caligrafia, copie o parágrafo integral para `relato.destaque`.

## 3. Valide

Execute:

```powershell
npm test
npm run serve
```

Revise em desktop e tela estreita, use as setas do teclado, abra o índice e visualize a impressão. Confirme que não há texto cortado, que os acentos estão corretos e que a fotografia desaparece na impressão deixando o espaço físico vazio.

## 4. Preserve a numeração

Cada nova aventura acrescenta duas páginas. Não insira uma aventura entre itens existentes depois que páginas físicas forem impressas sem aprovação explícita, pois isso renumera tudo que vem depois.
