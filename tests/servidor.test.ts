import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("GET / serve o gravador cassete", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("ARA 484"));
  assert.ok(html.includes("carretel"));
  assert.ok(html.includes("speechSynthesis"));
  assert.ok(!html.includes("https://"), "sem recursos externos");
});

test("GET /api/saude e /api/frases (sem texto)", async () => {
  const saude = await (await fetch(`${base}/api/saude`)).json() as { ok: boolean; frases: number };
  assert.equal(saude.ok, true);
  assert.equal(saude.frases, 18);
  const lista = await (await fetch(`${base}/api/frases?nivel=1`)).json() as {
    total: number; frases: Record<string, unknown>[];
  };
  assert.equal(lista.total, 6);
  assert.ok(!("texto" in lista.frases[0]));
});

test("GET /api/sorteio determinístico; nível inválido é 400", async () => {
  const a = await (await fetch(`${base}/api/sorteio?seed=484&nivel=2`)).json() as { id: string; nivel: number };
  const b = await (await fetch(`${base}/api/sorteio?seed=484&nivel=2`)).json() as { id: string };
  assert.equal(a.id, b.id);
  assert.equal(a.nivel, 2);
  assert.equal((await fetch(`${base}/api/sorteio?nivel=9`)).status, 400);
});

test("POST /api/corrigir por id e por referência", async () => {
  const r = await fetch(`${base}/api/corrigir`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ referencia: "o gato dorme", transcricao: "o gato corre" }),
  });
  assert.equal(r.status, 200);
  const c = await r.json() as { substituicoes: number; nota: number };
  assert.equal(c.substituicoes, 1);
  assert.equal(c.nota, 66.7);
});

test("POST /api/estatisticas e /api/demo", async () => {
  const r = await fetch(`${base}/api/estatisticas`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ tentativas: [{ referencia: "sol e mar", transcricao: "sol e mar" }] }),
  });
  assert.equal(r.status, 200);
  assert.equal(((await r.json()) as { notaMedia: number }).notaMedia, 100);
  const demo = await (await fetch(`${base}/api/demo`)).json() as { notaMedia: number };
  assert.equal(demo.notaMedia, 89.3);
});

test("400, 404 e 405", async () => {
  assert.equal((await fetch(`${base}/api/inexistente`)).status, 404);
  assert.equal((await fetch(`${base}/api/corrigir`)).status, 405);
  assert.equal((await fetch(`${base}/api/saude`, { method: "POST" })).status, 405);
  const ruim = await fetch(`${base}/api/corrigir`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{não é json",
  });
  assert.equal(ruim.status, 400);
  const semCampos = await fetch(`${base}/api/corrigir`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ transcricao: "oi" }),
  });
  assert.equal(semCampos.status, 400);
});
