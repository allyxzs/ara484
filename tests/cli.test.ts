import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara484");
const rodar = (...args: string[]) => spawnSync(bin, args, { encoding: "utf-8" });

test("demo imprime os valores-âncora", () => {
  const saida = execFileSync(bin, ["demo"], { encoding: "utf-8" });
  assert.ok(saida.includes("Nota média: 89,3"));
  assert.ok(saida.includes("WER médio: 12,0%"));
  assert.ok(saida.includes("45/50"));
  assert.ok(saida.includes("[no→aos]"));
});

test("help e --version", () => {
  assert.ok(rodar("help").stdout.includes("serve"));
  assert.equal(rodar("--version").stdout.trim(), "ara484-ditado 1.0.0");
  assert.equal(rodar("comando-que-nao-existe").status, 2);
});

test("corrigir: perfeita sai 0, com erro sai 1", () => {
  assert.equal(rodar("corrigir", "o gato dorme", "o gato dorme").status, 0);
  const r = rodar("corrigir", "o gato dorme", "o gato corre");
  assert.equal(r.status, 1);
  assert.ok(r.stdout.includes('escreveu "corre"'));
  assert.equal(rodar("corrigir", "a estação", "a estacao", "--sem-acentos").status, 0);
});

test("frases e analise do exemplo", () => {
  const frases = rodar("frases", "--nivel", "3");
  assert.equal(frases.status, 0);
  assert.ok(frases.stdout.includes("total: 5 frases"));
  const analise = rodar("analise", join(raiz, "exemplo", "tentativas.json"));
  assert.equal(analise.status, 0);
  assert.ok(analise.stdout.includes("Nota média: 89,3"));
});

test("grafico no stdout é SVG determinístico", () => {
  const a = execFileSync(bin, ["grafico"], { encoding: "utf-8" });
  const b = execFileSync(bin, ["grafico"], { encoding: "utf-8" });
  assert.equal(a, b);
  assert.ok(a.startsWith("<svg"));
});
