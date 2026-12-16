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
    assert.ok([undefined, "vertical"].includes(adventure.foto.orientacao), `Orientação de foto inválida em ${adventure.id}`);
  }

  const { paginaEsquerda, paginaDireita, destaque } = adventure.relato;
  if (destaque !== undefined) {
    assert.equal([...paginaEsquerda, ...paginaDireita].filter((text) => text === destaque).length, 1);
  }

  for (const engraving of adventure.composicao?.gravuras ?? []) {
    assert.match(engraving, /^assets\/gravuras\/[a-z0-9-]+\.(png|webp|jpe?g)$/);
    await access(path.join(root, engraving));
  }

  const sketches = adventure.composicao?.rabiscos ?? [];
  if (!adventure.demonstracao && (paginaEsquerda.length || paginaDireita.length)) {
    assert.ok(sketches.some(({ pagina, apos, alinhamento }) => {
      const paragraphs = pagina === "esquerda" ? paginaEsquerda : paginaDireita;
      return ["esquerda", "direita"].includes(alinhamento) && apos < paragraphs.length;
    }), `O registro ${adventure.id} precisa de um rabisco com texto ao lado.`);
  } else if (!adventure.demonstracao) {
    assert.ok(adventure.foto?.src, `O registro ${adventure.id} precisa de relato ou fotografia.`);
  }
  for (const sketch of sketches) {
    assert.match(sketch.src, /^assets\/gravuras\/[a-z0-9-]+\.(png|webp)$/);
    assert.ok(["esquerda", "direita"].includes(sketch.pagina));
    assert.ok(["esquerda", "centro", "direita"].includes(sketch.alinhamento));
    if (sketch.linhas !== undefined) {
      assert.ok([4, 5, 6].includes(sketch.linhas), `Tamanho do rabisco inválido em ${adventure.id}.`);
    }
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

function fontTables(font) {
  const tables = new Map();
  for (let index = 0; index < font.readUInt16BE(4); index++) {
    const record = 12 + index * 16;
    const tag = font.toString("ascii", record, record + 4);
    const offset = font.readUInt32BE(record + 8);
    const length = font.readUInt32BE(record + 12);
    tables.set(tag, font.subarray(offset, offset + length));
  }
  return tables;
}

function glyphBytes(tables, index) {
  const coordinates = tables.get("loca");
  const longOffsets = tables.get("head").readInt16BE(50) === 1;
  const offset = (id) => longOffsets ? coordinates.readUInt32BE(id * 4) : coordinates.readUInt16BE(id * 2) * 2;
  return tables.get("glyf").subarray(offset(index), offset(index + 1));
}

const revisedFont = await readFile(path.join(root, "fonts", "DiarioManuscritoV2-ft.ttf"));
const originals = fontTables(extractedFont);
const revised = fontTables(revisedFont);
assert.deepEqual([...revised.keys()], [...originals.keys()]);
for (const [tag, table] of originals) {
  // head includes the file checksum, and loca stores the offsets into the outlines.
  if (!["glyf", "head", "loca"].includes(tag)) {
    assert.ok(table.equals(revised.get(tag)), `Tabela ${tag} da fonte foi alterada.`);
  }
}
const updatedGlyphs = [];
for (let index = 0; index < originals.get("maxp").readUInt16BE(4); index++) {
  if (!glyphBytes(originals, index).equals(glyphBytes(revised, index))) updatedGlyphs.push(index);
}
// These are f, t, and their respective organic1 and organic2 shapes in the archived V2.
assert.deepEqual(updatedGlyphs, [51, 65, 193, 207, 298, 312], "A revisão deve alterar apenas f e t minúsculos.");

console.log(`Validação concluída: ${data.aventuras.length} aventura(s), ${data.aventuras.length * 2} páginas de aventura.`);
