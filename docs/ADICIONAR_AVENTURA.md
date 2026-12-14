# Como adicionar uma aventura

## 1. Prepare a fotografia

Coloque a imagem otimizada em `assets/fotos/`. Prefira JPEG para fotografias e um nome estável em minúsculas, sem espaços, por exemplo:

```text
assets/fotos/2026-04-trilha-da-serra.jpg
```

Mantenha a fotografia original fora do repositório se ela não estiver autorizada para publicação. Não adicione amostras privadas de caligrafia.

## 2. Acrescente o item ao JSON

Edite `data/aventuras.json` e adicione o novo objeto **no fim** de `aventuras`. Não altere IDs ou a ordem de aventuras já impressas.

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

Para uma composição em revisão, use `"status": "em-revisao"`. Nesse estado, `data` e `foto.src` podem ser `null` enquanto os elementos estiverem pendentes. Remova o status ao concluir a revisão e preencher os campos. Para destacar uma fala com a mesma caligrafia, copie o parágrafo integral para `relato.destaque`.

## 3. Valide

Execute:

```powershell
npm test
npm run serve
```

Revise em desktop e tela estreita, use as setas do teclado, abra o índice e visualize a impressão. Confirme que não há texto cortado, que os acentos estão corretos e que a fotografia desaparece na impressão deixando o espaço físico vazio.

## 4. Preserve a numeração

Cada nova aventura acrescenta duas páginas. Não insira uma aventura entre itens existentes depois que páginas físicas forem impressas sem aprovação explícita, pois isso renumera tudo que vem depois.
