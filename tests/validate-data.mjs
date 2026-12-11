import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(path.join(root, "data", "aventuras.json"), "utf8"));

assert.equal(data.versao, 1, "A versão inicial do contrato deve ser 1.");
assert.ok(Array.isArray(data.aventuras), "aventuras deve ser uma lista.");
assert.ok(data.aventuras.length > 0, "A versão inicial deve manter ao menos a demonstração.");

const ids = new Set();
for (const adventure of data.aventuras) {
  assert.match(adventure.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `ID inválido: ${adventure.id}`);
  assert.ok(!ids.has(adventure.id), `ID duplicado: ${adventure.id}`);
  ids.add(adventure.id);
  assert.match(adventure.data, /^\d{4}-\d{2}-\d{2}$/, `Data inválida em ${adventure.id}`);
  assert.equal(Number.isNaN(Date.parse(`${adventure.data}T00:00:00Z`)), false, `Data inexistente em ${adventure.id}`);
  assert.equal(typeof adventure.demonstracao, "boolean", `Marcação demonstracao ausente em ${adventure.id}`);
  assert.ok(Array.isArray(adventure.relato?.paginaEsquerda), `Página esquerda ausente em ${adventure.id}`);
  assert.ok(Array.isArray(adventure.relato?.paginaDireita), `Página direita ausente em ${adventure.id}`);
  assert.ok(["inicio", "fim"].includes(adventure.composicao?.foto), `Composição inválida em ${adventure.id}`);
  assert.ok(Object.hasOwn(adventure.foto ?? {}, "src"), `Foto ausente em ${adventure.id}`);

  if (!adventure.demonstracao) {
    assert.ok(adventure.foto.src, `A aventura real ${adventure.id} precisa de fotografia.`);
  }

  if (adventure.foto.src) {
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
