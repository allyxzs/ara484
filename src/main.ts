#!/usr/bin/env node
// ARA 484 Ditado — CLI: demo, serve, grafico, corrigir, frases, analise, help.
import { readFileSync, writeFileSync } from "node:fs";
import { corrigir, demo, estatisticas, FRASES, tokenizar, type Estatisticas, type Tentativa } from "./ditado.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const num = (n: number): string => n.toFixed(1).replace(".", ",");

function relatorio(est: Estatisticas, titulo: string): string {
  const linhas: string[] = [
    `ARA 484 DITADO — ${titulo}`,
    "Aperte o play, ouça a fita, escreva de ouvido",
    "",
  ];
  est.correcoes.forEach((c, i) => {
    const marcas = c.operacoes.map((o) => {
      if (o.tipo === "igual") return o.esperado;
      if (o.tipo === "substituicao") return `[${o.ouvido}→${o.esperado}]`;
      if (o.tipo === "omissao") return `[faltou:${o.esperado}]`;
      return `[sobrou:${o.ouvido}]`;
    }).join(" ");
    linhas.push(`fita ${i + 1} · nota ${num(c.nota)} · WER ${num(c.wer)}% · ${c.acertos}/${c.palavrasReferencia} palavras`);
    linhas.push(`  ditado:     ${c.referencia}`);
    linhas.push(`  transcrito: ${c.transcricao}`);
    linhas.push(`  correção:   ${marcas}`);
  });
  linhas.push(
    "",
    `Tentativas: ${est.tentativas} (${est.perfeitas} perfeita${est.perfeitas === 1 ? "" : "s"})`,
    `Nota média: ${num(est.notaMedia)} · melhor: ${num(est.melhorNota)}`,
    `WER médio: ${num(est.werMedio)}% (${est.substituicoes} substituições, ${est.omissoes} omissões, ${est.insercoes} inserç${est.insercoes === 1 ? "ão" : "ões"})`,
    `Palavras certas: ${est.acertos}/${est.palavrasReferencia}`,
    `Ritmo: ${est.palavrasPorMinuto === null ? "sem tempos registrados" : `${num(est.palavrasPorMinuto)} palavras/min`}`,
    `Por categoria: ${est.porCategoria.map((c) => `${c.categoria} ${num(c.notaMedia)} (${c.tentativas}×)`).join(" · ")}`,
    `Mais erradas: ${est.maisErradas.length ? est.maisErradas.map((e) => `${e.palavra} (${e.vezes}×)`).join(", ") : "nenhuma"}`,
  );
  return linhas.join("\n");
}

const AJUDA = `ARA 484 Ditado — ditado e treino de transcrição, 100% local
Aperte o play, ouça a fita, escreva de ouvido

Uso:
  ara484 demo                      sessão fixa de 5 fitas, corrigida palavra a palavra
  ara484 serve [--porta N]         gravador web em http://127.0.0.1:${PORTA_PADRAO}
  ara484 grafico [arquivo.svg]     gráfico SVG da demo (stdout se omitir o arquivo)
  ara484 corrigir "ditado" "o que você escreveu" [--sem-acentos]
  ara484 frases [--nivel 1|2|3]    lista o banco de frases (sem revelar o texto? revela: é local)
  ara484 analise tentativas.json   estatísticas de um arquivo de tentativas
  ara484 help | --help             esta ajuda
  ara484 --version                 versão

Sem rede: a voz é a síntese do navegador; a correção roda nesta máquina.`;

function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  switch (comando) {
    case undefined:
    case "help":
    case "--help":
    case "-h":
      console.log(AJUDA);
      return 0;
    case "--version":
    case "-V":
      console.log("ara484-ditado 1.0.0");
      return 0;
    case "demo":
      console.log(relatorio(demo(), "sessão demo (5 fitas fixas)"));
      return 0;
    case "grafico": {
      const svg = graficoSvg();
      if (resto[0]) {
        writeFileSync(resto[0], svg);
        console.log(`gráfico gravado em ${resto[0]} (${Buffer.byteLength(svg)} bytes)`);
      } else process.stdout.write(svg);
      return 0;
    }
    case "serve": {
      const idx = resto.indexOf("--porta");
      const porta = idx >= 0 ? Number(resto[idx + 1]) : PORTA_PADRAO;
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        console.error("porta inválida");
        return 2;
      }
      servir(porta);
      return 0;
    }
    case "corrigir": {
      const semAcentos = resto.includes("--sem-acentos");
      const textos = resto.filter((a) => a !== "--sem-acentos");
      if (textos.length !== 2) {
        console.error('uso: ara484 corrigir "frase ditada" "sua transcrição" [--sem-acentos]');
        return 2;
      }
      const c = corrigir(textos[0], textos[1], { acentos: !semAcentos });
      console.log(`nota ${num(c.nota)} · WER ${num(c.wer)}% · ${c.acertos}/${c.palavrasReferencia} palavras certas`);
      for (const o of c.operacoes) {
        if (o.tipo === "substituicao") console.log(`  troca:   escreveu "${o.ouvido}", o ditado era "${o.esperado}"`);
        if (o.tipo === "omissao") console.log(`  faltou:  "${o.esperado}"`);
        if (o.tipo === "insercao") console.log(`  sobrou:  "${o.ouvido}"`);
      }
      if (c.perfeita) console.log("  perfeita — nenhuma palavra fora do lugar");
      return c.perfeita ? 0 : 1;
    }
    case "frases": {
      const idx = resto.indexOf("--nivel");
      const nivel = idx >= 0 ? Number(resto[idx + 1]) : undefined;
      const lista = FRASES.filter((f) => nivel === undefined || f.nivel === nivel);
      for (const f of lista) {
        console.log(`${f.id} · nível ${f.nivel} · ${f.categoria} · ${tokenizar(f.texto).length} palavras — ${f.texto}`);
      }
      console.log(`total: ${lista.length} frases`);
      return 0;
    }
    case "analise": {
      if (!resto[0]) {
        console.error("uso: ara484 analise tentativas.json");
        return 2;
      }
      const dados = JSON.parse(readFileSync(resto[0], "utf-8")) as Tentativa[] | { tentativas: Tentativa[] };
      const tentativas = Array.isArray(dados) ? dados : dados.tentativas;
      console.log(relatorio(estatisticas(tentativas), `análise de ${resto[0]}`));
      return 0;
    }
    default:
      console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
      return 2;
  }
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (e) {
  console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 2;
}
