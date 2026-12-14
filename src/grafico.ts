// Gráfico SVG determinístico: nota de cada tentativa da sessão demo,
// desenhado como etiqueta de fita com barras de nível (VU).
import { demo } from "./ditado.ts";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function graficoSvg(): string {
  const est = demo();
  const largura = 820;
  const altura = 360;
  const base = 292;
  const topo = 84;
  const altMax = base - topo;
  const n = est.correcoes.length;
  const passo = 132;
  const x0 = (largura - passo * n) / 2 + 16;
  const cores = ["#2e7d4f", "#c7512c", "#d99a26", "#2e7d4f", "#c7512c"];

  const barras = est.correcoes.map((c, i) => {
    const h = Math.round((c.nota / 100) * altMax);
    const x = x0 + i * passo;
    const y = base - h;
    const rotulo = `fita ${i + 1} · ${["cotidiano", "cidade", "culinária", "música", "trabalho"][i]}`;
    return [
      `<rect x="${x}" y="${y}" width="72" height="${h}" rx="4" fill="${cores[i]}"/>`,
      `<text x="${x + 36}" y="${y - 10}" text-anchor="middle" font-size="19" font-weight="bold" fill="#2b2118">${c.nota.toFixed(1).replace(".", ",")}</text>`,
      `<text x="${x + 36}" y="${base + 24}" text-anchor="middle" font-size="14" fill="#5a4a38">${esc(rotulo)}</text>`,
      `<text x="${x + 36}" y="${base + 44}" text-anchor="middle" font-size="12" fill="#8a755c">WER ${c.wer.toFixed(1).replace(".", ",")}%</text>`,
    ].join("\n  ");
  }).join("\n  ");

  const grade = [0, 25, 50, 75, 100].map((v) => {
    const y = base - Math.round((v / 100) * altMax);
    return `<line x1="56" y1="${y}" x2="764" y2="${y}" stroke="#d8c9a8" stroke-width="1"/>` +
      `<text x="48" y="${y + 4}" text-anchor="end" font-size="12" fill="#8a755c">${v}</text>`;
  }).join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" font-family="Georgia, 'Times New Roman', serif">
  <rect width="${largura}" height="${altura}" fill="#f3e9d2"/>
  <rect x="14" y="14" width="${largura - 28}" height="${altura - 28}" rx="12" fill="none" stroke="#b39b6d" stroke-width="2"/>
  <text x="410" y="46" text-anchor="middle" font-size="24" font-weight="bold" fill="#2b2118">ARA 484 Ditado — nota por fita da sessão demo</text>
  <text x="410" y="68" text-anchor="middle" font-size="14" fill="#5a4a38">média ${est.notaMedia.toFixed(1).replace(".", ",")} · WER médio ${est.werMedio.toFixed(1).replace(".", ",")}% · ${est.acertos}/${est.palavrasReferencia} palavras certas</text>
  ${grade}
  ${barras}
</svg>
`;
}
