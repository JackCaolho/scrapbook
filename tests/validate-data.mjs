import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(path.join(root, "data", "aventuras.json"), "utf8"));

assert.equal(data.versao, 1, "A versão inicial do contrato deve ser 1.");
assert.ok(Array.isArray(data.aventuras), "aventuras deve ser uma lista.");

const ids = new Set();
const byId = new Map(data.aventuras.map((adventure) => [adventure.id, adventure]));
for (const adventure of data.aventuras) {
  assert.match(adventure.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `ID inválido: ${adventure.id}`);
  assert.ok(!ids.has(adventure.id), `ID duplicado: ${adventure.id}`);
  ids.add(adventure.id);
  if (adventure.data !== null) {
    assert.match(adventure.data, /^\d{4}-\d{2}-\d{2}$/, `Data inválida em ${adventure.id}`);
    const date = new Date(`${adventure.data}T00:00:00Z`);
    assert.ok(!Number.isNaN(date.valueOf()) && date.toISOString().startsWith(adventure.data), `Data inexistente em ${adventure.id}`);
  }
  if (adventure.dataDoRegistro !== undefined) {
    const source = byId.get(adventure.dataDoRegistro);
    assert.equal(adventure.data, null, `Data duplicada em ${adventure.id}`);
    assert.ok(source && source !== adventure && !source.dataDoRegistro, `Referência de data inválida em ${adventure.id}`);
  }
  assert.equal(typeof adventure.demonstracao, "boolean", `Marcação demonstracao ausente em ${adventure.id}`);
  assert.ok(Array.isArray(adventure.relato?.paginaEsquerda), `Página esquerda ausente em ${adventure.id}`);
  assert.ok(Array.isArray(adventure.relato?.paginaDireita), `Página direita ausente em ${adventure.id}`);
  if (adventure.foto !== undefined || adventure.composicao?.foto !== undefined) {
    assert.ok(["inicio", "fim"].includes(adventure.composicao?.foto), `Composição inválida em ${adventure.id}`);
    assert.ok(Object.hasOwn(adventure.foto ?? {}, "src"), `Foto ausente em ${adventure.id}`);
  }

  const { paginaEsquerda, paginaDireita, destaque } = adventure.relato;
  if (destaque !== undefined) {
    assert.equal([...paginaEsquerda, ...paginaDireita].filter((text) => text === destaque).length, 1);
  }

  for (const engraving of adventure.composicao?.gravuras ?? []) {
    assert.match(engraving, /^assets\/gravuras\/[a-z0-9-]+\.(png|webp|jpe?g)$/);
    await access(path.join(root, engraving));
  }

  for (const sketch of adventure.composicao?.rabiscos ?? []) {
    assert.match(sketch.src, /^assets\/gravuras\/[a-z0-9-]+\.(png|webp)$/);
    assert.ok(["esquerda", "direita"].includes(sketch.pagina));
    assert.ok(["esquerda", "centro", "direita"].includes(sketch.alinhamento));
    const paragraphs = sketch.pagina === "esquerda" ? paginaEsquerda : paginaDireita;
    assert.ok(Number.isInteger(sketch.apos) && sketch.apos >= 0 && sketch.apos <= paragraphs.length);
    await access(path.join(root, sketch.src));
  }

  if (adventure.foto?.src) {
    assert.ok(!path.isAbsolute(adventure.foto.src), `Use caminho relativo em ${adventure.id}`);
    await access(path.join(root, adventure.foto.src));
    assert.ok(adventure.foto.alt.trim(), `Texto alternativo ausente em ${adventure.id}`);
  }
}

const prototypePath = path.join(root, "prototype", "Scrapbook_Digital.html");
const fontPath = path.join(root, "fonts", "DiarioManuscritoV2.ttf");
await access(fontPath);
await access(prototypePath);
await access(path.join(root, "index.html"));

const prototype = await readFile(prototypePath, "utf8");
const embeddedFont = prototype.match(/data:font\/ttf;base64,([^)]+)/)?.[1];
assert.ok(embeddedFont, "A fonte incorporada não foi encontrada no protótipo preservado.");
const extractedFont = await readFile(fontPath);
assert.deepEqual(extractedFont, Buffer.from(embeddedFont, "base64"), "A fonte V2 extraída difere da fonte do protótipo.");
const fontTableText = extractedFont.toString("latin1");
assert.ok(fontTableText.includes("GSUB"), "A tabela OpenType GSUB não foi preservada.");
assert.ok(fontTableText.includes("calt"), "A alternância contextual calt não foi preservada.");

console.log(`Validação concluída: ${data.aventuras.length} aventura(s), ${data.aventuras.length * 2} páginas de aventura.`);
