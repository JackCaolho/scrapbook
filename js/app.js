const DATA_URL = new URL("../data/aventuras.json", import.meta.url);

const elements = {
  book: document.querySelector("#book"),
  bookFrame: document.querySelector("#book-frame"),
  loading: document.querySelector("#loading"),
  pagination: document.querySelector("#pagination"),
  previous: document.querySelector("#previous"),
  next: document.querySelector("#next"),
  status: document.querySelector("#page-status"),
  indexDialog: document.querySelector("#index-dialog"),
  indexList: document.querySelector("#index-list"),
  openIndex: document.querySelector("#open-index"),
  closeIndex: document.querySelector("#close-index"),
  printBook: document.querySelector("#print-book"),
  contentStatus: document.querySelector("#content-status"),
};

const state = {
  current: 0,
  spreads: [],
  data: null,
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validateData(data) {
  assert(data && typeof data === "object", "O arquivo de aventuras não contém um objeto válido.");
  assert(data.livro && typeof data.livro === "object", "As informações do livro estão ausentes.");
  assert(Array.isArray(data.aventuras), "A lista de aventuras está ausente.");

  const ids = new Set();
  const byId = new Map(data.aventuras.map((adventure) => [adventure.id, adventure]));
  data.aventuras.forEach((adventure, index) => {
    const label = `Aventura ${index + 1}`;
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(adventure.id), `${label}: ID inválido.`);
    assert(!ids.has(adventure.id), `${label}: ID duplicado.`);
    ids.add(adventure.id);
    assert(adventure.demonstracao === true || adventure.demonstracao === false, `${label}: informe demonstracao.`);
    assert(typeof adventure.titulo === "string" && adventure.titulo.trim(), `${label}: título ausente.`);
    assert(adventure.data === null || /^\d{4}-\d{2}-\d{2}$/.test(adventure.data), `${label}: data deve usar AAAA-MM-DD.`);
    if (adventure.dataDoRegistro !== undefined) {
      const source = byId.get(adventure.dataDoRegistro);
      assert(adventure.data === null && source && source !== adventure && !source.dataDoRegistro, `${label}: referência de data inválida.`);
    }
    assert(typeof adventure.local === "string" && adventure.local.trim(), `${label}: local ausente.`);
    assert(adventure.relato && Array.isArray(adventure.relato.paginaEsquerda), `${label}: página esquerda ausente.`);
    assert(adventure.relato && Array.isArray(adventure.relato.paginaDireita), `${label}: página direita ausente.`);
    if (adventure.foto !== undefined || adventure.composicao?.foto !== undefined) {
      assert(Object.hasOwn(adventure.foto ?? {}, "src"), `${label}: referência de foto ausente.`);
      assert(["inicio", "fim"].includes(adventure.composicao?.foto), `${label}: composição de foto inválida.`);
      assert(adventure.foto.orientacao === undefined || adventure.foto.orientacao === "vertical", `${label}: orientação de foto inválida.`);
    }
  });
}

function formatDate(isoDate) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

function createCover(book) {
  const spread = createElement("article", "spread spread--cover");
  spread.dataset.label = "Capa";
  const cover = createElement("div", "cover");
  const panel = createElement("div", "cover__panel");
  panel.append(
    createElement("span", "eyebrow", book.volume),
    createElement("h1", "", book.titulo),
    createElement("p", "", book.subtitulo),
  );
  cover.append(panel);
  spread.append(cover);
  return spread;
}

function createPage(side, number) {
  const page = createElement("section", `page page--${side}`);
  const content = createElement("div", "page__content");
  page.append(content);
  if (number !== null) page.append(createElement("span", "page__number", String(number)));
  return { page, content };
}

function adventurePageRange(index) {
  const first = index * 2 + 2;
  return [first, first + 1].map((number) => String(number).padStart(2, "0"));
}

function appendParagraphs(container, paragraphs, highlight, sketches = []) {
  function appendSketches(position) {
    for (const sketch of sketches.filter(({ apos }) => apos === position)) {
      const image = createElement("img", `page__sketch page__sketch--${sketch.alinhamento}`);
      image.src = sketch.src;
      image.alt = "";
      if (sketch.linhas !== undefined) image.dataset.linhas = sketch.linhas;
      container.append(image);
    }
  }

  appendSketches(0);
  paragraphs.forEach((paragraph, index) => {
    const className = paragraph === highlight ? "page__quote" : "";
    container.append(createElement("p", className, paragraph));
    appendSketches(index + 1);
  });
}

function createIntroSpread(book, adventures) {
  const spread = createElement("article", "spread spread--pages");
  spread.dataset.label = "Índice e apresentação";
  const left = createPage("left", null);
  const right = createPage("right", 1);

  left.content.append(createElement("span", "eyebrow", "Índice"), createElement("h2", "", "Nossas aventuras"));
  const list = createElement("ol", "book-index");
  adventures.forEach((adventure, index) => {
    const item = createElement("li");
    item.append(
      createElement("span", "", adventurePageRange(index).join("–")),
      createElement("span", "", adventure.titulo),
    );
    list.append(item);
  });
  left.content.append(list);

  right.content.append(
    createElement("span", "eyebrow", "Apresentação"),
    createElement("h2", "", book.apresentacaoTitulo),
  );
  appendParagraphs(right.content, book.apresentacao);
  if (adventures.length && adventures.every((adventure) => adventure.demonstracao)) {
    right.content.append(createElement("p", "page__note", "O conteúdo desta versão é demonstrativo e será substituído pelos relatos reais do casal."));
  }

  spread.append(left.page, right.page);
  return spread;
}

function createPhoto(photo, isDemo) {
  const figure = createElement("figure", "photo-slot");
  if (photo.orientacao === "vertical") figure.classList.add("photo-slot--vertical");
  if (photo.src) {
    const image = createElement("img");
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = "lazy";
    image.decoding = "async";
    figure.append(image);
  } else {
    const placeholder = createElement("div", "photo-slot__placeholder");
    placeholder.append(
      createElement("span", "", isDemo ? "Fotografia demonstrativa\n10 × 15 cm" : "Fotografia · 10 × 15 cm"),
    );
    placeholder.firstChild.style.whiteSpace = "pre-line";
    figure.append(placeholder);
  }
  if (photo.legenda) figure.append(createElement("figcaption", "", photo.legenda));
  return figure;
}

function createAdventureSpread(adventure, index, date) {
  const [firstPage, secondPage] = adventurePageRange(index);
  const spread = createElement("article", "spread spread--pages");
  spread.id = `aventura-${adventure.id}`;
  spread.classList.add("spread--diario");
  spread.dataset.label = adventure.titulo;
  const left = createPage("left", firstPage);
  const right = createPage("right", secondPage);

  if (adventure.demonstracao) left.content.append(createElement("span", "demo-stamp", "Aventura demonstrativa"));
  const meta = createElement("div", "page__meta");
  meta.append(
    createElement("span", "page__date", date === null ? "Data a confirmar" : formatDate(date)),
    createElement("span", "", adventure.local),
  );
  left.content.append(meta, createElement("h1", "", adventure.titulo));

  if (adventure.composicao?.foto === "inicio") left.content.append(createPhoto(adventure.foto, adventure.demonstracao));
  const sketches = adventure.composicao?.rabiscos ?? [];
  appendParagraphs(left.content, adventure.relato.paginaEsquerda, adventure.relato.destaque,
    sketches.filter(({ pagina }) => pagina === "esquerda"));
  appendParagraphs(right.content, adventure.relato.paginaDireita, adventure.relato.destaque,
    sketches.filter(({ pagina }) => pagina === "direita"));
  if (adventure.composicao?.foto === "fim") right.content.append(createPhoto(adventure.foto, adventure.demonstracao));

  if (adventure.nota) right.content.append(createElement("p", "page__note", adventure.nota));
  for (const engraving of adventure.composicao?.gravuras ?? []) {
    const image = createElement("img", "page__engraving");
    image.src = engraving;
    image.alt = "";
    left.content.append(image);
  }
  spread.append(left.page, right.page);
  return spread;
}

function createBackCover(book) {
  const spread = createElement("article", "spread spread--back-cover");
  spread.dataset.label = "Contracapa";
  const cover = createElement("div", "cover");
  const panel = createElement("div", "cover__panel");
  panel.append(createElement("span", "eyebrow", "Fim deste volume"), createElement("p", "", book.contracapa));
  cover.append(panel);
  spread.append(cover);
  return spread;
}

function renderIndex(adventures) {
  elements.indexList.replaceChildren();
  adventures.forEach((adventure, index) => {
    const item = createElement("li");
    const button = createElement("button");
    button.type = "button";
    button.append(
      createElement("span", "index-list__pages", adventurePageRange(index).join("–")),
      createElement("span", "", adventure.titulo),
    );
    button.addEventListener("click", () => {
      elements.indexDialog.close();
      showSpread(index + 2);
    });
    item.append(button);
    elements.indexList.append(item);
  });
}

function showSpread(index, animate = true) {
  if (index < 0 || index >= state.spreads.length) return;
  state.current = index;
  state.spreads.forEach((spread, spreadIndex) => {
    spread.hidden = spreadIndex !== index;
    spread.classList.remove("is-entering");
  });

  const current = state.spreads[index];
  if (animate) {
    requestAnimationFrame(() => current.classList.add("is-entering"));
  }

  elements.previous.disabled = index === 0;
  elements.next.disabled = index === state.spreads.length - 1;
  elements.status.textContent = `${current.dataset.label} · ${index + 1} de ${state.spreads.length}`;
  document.title = `${current.dataset.label} — Scrapbook Digital`;
  elements.bookFrame.scrollIntoView({
    behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    block: "start",
  });
}

function renderBook(data) {
  const datesById = new Map(data.aventuras.map(({ id, data }) => [id, data]));
  const isDemo = data.aventuras.length && data.aventuras.every((adventure) => adventure.demonstracao);
  const inReview = data.aventuras.some((adventure) => adventure.status === "em-revisao");
  elements.contentStatus.textContent = isDemo ? "conteúdo demonstrativo" : inReview ? "composição em revisão" : "";
  elements.contentStatus.hidden = !elements.contentStatus.textContent;
  const spreads = [
    createCover(data.livro),
    createIntroSpread(data.livro, data.aventuras),
    ...data.aventuras.map((adventure, index) =>
      createAdventureSpread(adventure, index, adventure.dataDoRegistro
        ? datesById.get(adventure.dataDoRegistro)
        : adventure.data)),
    createBackCover(data.livro),
  ];

  elements.book.replaceChildren(...spreads);
  state.spreads = spreads;
  renderIndex(data.aventuras);
  showSpread(0, false);
  elements.loading.hidden = true;
  elements.bookFrame.hidden = false;
  elements.pagination.hidden = false;
}

function showError(error) {
  console.error(error);
  elements.loading.className = "error-message";
  elements.loading.textContent = `Não foi possível abrir o livro. ${error.message}`;
}

elements.previous.addEventListener("click", () => showSpread(state.current - 1));
elements.next.addEventListener("click", () => showSpread(state.current + 1));
elements.openIndex.addEventListener("click", () => elements.indexDialog.showModal());
elements.closeIndex.addEventListener("click", () => elements.indexDialog.close());
elements.printBook.addEventListener("click", () => window.print());

elements.indexDialog.addEventListener("click", (event) => {
  if (event.target === elements.indexDialog) elements.indexDialog.close();
});

document.addEventListener("keydown", (event) => {
  if (elements.indexDialog.open) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft" || event.key === "PageUp") showSpread(state.current - 1);
  if (event.key === "ArrowRight" || event.key === "PageDown") showSpread(state.current + 1);
  if (event.key === "Home") showSpread(0);
  if (event.key === "End") showSpread(state.spreads.length - 1);
});

Promise.all([
  fetch(DATA_URL, { cache: "no-store" }).then((response) => {
    if (!response.ok) throw new Error(`O arquivo de dados respondeu com HTTP ${response.status}.`);
    return response.json();
  }),
  document.fonts.load('1em "Diario Manuscrito V2"'),
])
  .then(([data, loadedFonts]) => {
    assert(loadedFonts.length > 0, "A caligrafia V2 não pôde ser carregada; o livro foi interrompido para evitar substituição silenciosa.");
    validateData(data);
    state.data = data;
    renderBook(data);
  })
  .catch(showError);
