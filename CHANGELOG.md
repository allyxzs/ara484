# Changelog

## 1.0.0 — 2026-12-14

- Primeira versão do ARA 484 Ditado.
- Banco de 18 frases em pt-BR (6 categorias, 3 níveis) e sorteio
  determinístico por semente, sem repetir as já ouvidas.
- Correção palavra a palavra por alinhamento ótimo (substituição, omissão,
  inserção), com nota, WER, precisão e revocação; acentos cobrados ou não.
- Estatísticas de sessão: nota média, perfeitas, sequência, palavras/min,
  por categoria e palavras mais erradas.
- Gravador de fita cassete na web (127.0.0.1:4840): carretéis que giram,
  contador mecânico, VU, teclas grandes e voz da síntese do navegador.
- CLI com demo determinística, serve, grafico, corrigir, frases, analise e help.
- API JSON com 200/400/404/405, sem nenhuma chamada de rede.
