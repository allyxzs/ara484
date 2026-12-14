import { test } from "node:test";
import assert from "node:assert/strict";
import { corrigir, demo, estatisticas, FRASES, sorteio, tokenizar } from "../src/ditado.ts";
import { graficoSvg } from "../src/grafico.ts";

test("tokenizar: minúsculas, pontuação fora, hífen vira espaço", () => {
  assert.deepEqual(tokenizar("O trem, chegou ao meio-dia!"), ["o", "trem", "chegou", "ao", "meio", "dia"]);
  assert.deepEqual(tokenizar("estação", false), ["estacao"]);
  assert.deepEqual(tokenizar("   "), []);
});

test("transcrição perfeita: nota 100, WER 0", () => {
  const c = corrigir("O trem chegou à estação.", "o trem chegou à estação");
  assert.equal(c.perfeita, true);
  assert.equal(c.nota, 100);
  assert.equal(c.wer, 0);
  assert.equal(c.acertos, 5);
});

test("substituição palavra a palavra", () => {
  const c = corrigir(
    "A biblioteca municipal abre aos sábados pela manhã.",
    "a biblioteca municipal abre no sábado pela manhã",
  );
  assert.equal(c.substituicoes, 2);
  assert.equal(c.acertos, 6);
  assert.equal(c.nota, 75);
  assert.equal(c.wer, 25);
  assert.deepEqual(c.palavrasErradas, ["aos", "sábados"]);
});

test("omissão e inserção no mesmo alinhamento", () => {
  const c = corrigir(
    "O relatório precisa de revisão antes do envio.",
    "o relatório precisa revisão antes do envio final",
  );
  assert.equal(c.omissoes, 1);
  assert.equal(c.insercoes, 1);
  assert.equal(c.acertos, 7);
  assert.equal(c.nota, 87.5);
  assert.equal(c.wer, 25);
});

test("acentos: cobrados por padrão, ignorados com acentos=false", () => {
  const rigorosa = corrigir("A estação fica longe.", "a estacao fica longe");
  assert.equal(rigorosa.substituicoes, 1);
  const tolerante = corrigir("A estação fica longe.", "a estacao fica longe", { acentos: false });
  assert.equal(tolerante.perfeita, true);
});

test("transcrição vazia: tudo omissão, nota 0", () => {
  const c = corrigir("Guarde as chaves.", "");
  assert.equal(c.omissoes, 3);
  assert.equal(c.nota, 0);
  assert.equal(c.wer, 100);
  assert.equal(c.precisao, 0);
});

test("referência vazia é erro", () => {
  assert.throws(() => corrigir("  ", "algo"), /vazia/);
});

test("demo determinística: valores-âncora", () => {
  const est = demo();
  assert.equal(est.tentativas, 5);
  assert.equal(est.perfeitas, 1);
  assert.equal(est.notaMedia, 89.3);
  assert.equal(est.werMedio, 12);
  assert.equal(est.acertos, 45);
  assert.equal(est.palavrasReferencia, 50);
  assert.equal(est.substituicoes, 2);
  assert.equal(est.omissoes, 3);
  assert.equal(est.insercoes, 1);
  assert.equal(est.palavrasPorMinuto, 19.7);
  assert.deepEqual(est.correcoes.map((c) => c.nota), [100, 75, 91.7, 92.3, 87.5]);
});

test("estatísticas: categorias, mais erradas, sequência, sem tempos", () => {
  const est = estatisticas([
    { referencia: "o gato dorme", transcricao: "o gato dorme", categoria: "casa" },
    { referencia: "o gato corre", transcricao: "o cachorro corre", categoria: "casa" },
    { referencia: "o gato corre", transcricao: "o cachorro corre", categoria: "rua" },
    { referencia: "sol e mar", transcricao: "sol e mar", categoria: "rua" },
    { referencia: "lua cheia", transcricao: "lua cheia", categoria: "rua" },
  ]);
  assert.equal(est.perfeitas, 3);
  assert.equal(est.sequenciaPerfeitas, 2);
  assert.equal(est.palavrasPorMinuto, null);
  assert.deepEqual(est.maisErradas, [{ palavra: "gato", vezes: 2 }]);
  assert.deepEqual(
    est.porCategoria.map((c) => c.categoria),
    ["casa", "rua"],
  );
  assert.throws(() => estatisticas([]), /ao menos uma/);
});

test("banco de frases: 18 frases, ids únicos, 3 níveis", () => {
  assert.equal(FRASES.length, 18);
  assert.equal(new Set(FRASES.map((f) => f.id)).size, 18);
  for (const nivel of [1, 2, 3]) assert.ok(FRASES.some((f) => f.nivel === nivel));
});

test("sorteio determinístico e respeita filtro/exclusão", () => {
  assert.equal(sorteio(484).id, sorteio(484).id);
  assert.equal(sorteio(7, { nivel: 3 }).nivel, 3);
  const primeira = sorteio(7, { nivel: 1 });
  assert.notEqual(sorteio(7, { nivel: 1 }, [primeira.id]).id, primeira.id);
  assert.throws(() => sorteio(1, { categoria: "inexistente" }), /nenhuma frase/);
});

test("gráfico SVG determinístico com as notas da demo", () => {
  const svg = graficoSvg();
  assert.equal(svg, graficoSvg());
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("89,3"));
  assert.ok(svg.includes("45/50"));
});
