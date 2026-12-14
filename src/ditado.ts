// ARA 484 Ditado — núcleo: banco de frases, correção palavra a palavra
// (alinhamento por programação dinâmica, estilo WER) e estatísticas de treino.
// Tudo local, determinístico, sem rede e sem dependências.

export interface Frase {
  id: string;
  texto: string;
  categoria: string;
  nivel: 1 | 2 | 3;
}

export const FRASES: Frase[] = [
  { id: "cot-01", texto: "O trem chegou à estação antes do meio-dia.", categoria: "cotidiano", nivel: 1 },
  { id: "cot-02", texto: "Guarde as chaves na gaveta da cozinha.", categoria: "cotidiano", nivel: 1 },
  { id: "tra-01", texto: "A reunião começa às nove e meia.", categoria: "trabalho", nivel: 1 },
  { id: "nat-01", texto: "O céu ficou laranja no fim da tarde.", categoria: "natureza", nivel: 1 },
  { id: "cot-03", texto: "Ela comprou pão, leite e café no mercado.", categoria: "cotidiano", nivel: 1 },
  { id: "cul-01", texto: "A sopa leva cenoura, batata e um fio de azeite.", categoria: "culinária", nivel: 1 },
  { id: "cul-02", texto: "A receita pede duas xícaras de farinha e uma pitada de sal.", categoria: "culinária", nivel: 2 },
  { id: "cul-03", texto: "Deixe a massa descansar por quarenta minutos antes de assar.", categoria: "culinária", nivel: 2 },
  { id: "cid-01", texto: "A biblioteca municipal abre aos sábados pela manhã.", categoria: "cidade", nivel: 2 },
  { id: "cid-02", texto: "Durante a viagem, anotamos os nomes das pequenas cidades.", categoria: "cidade", nivel: 2 },
  { id: "tra-02", texto: "O técnico trocou o cabo e testou a conexão duas vezes.", categoria: "trabalho", nivel: 2 },
  { id: "tra-03", texto: "O relatório precisa de revisão antes do envio.", categoria: "trabalho", nivel: 2 },
  { id: "nat-02", texto: "O jardim floresceu depois das chuvas de primavera.", categoria: "natureza", nivel: 2 },
  { id: "mus-01", texto: "O maestro pediu silêncio, ergueu a batuta e a orquestra começou a tocar.", categoria: "música", nivel: 3 },
  { id: "mus-02", texto: "A gravação antiga guardava o ruído suave da fita magnética.", categoria: "música", nivel: 3 },
  { id: "tra-04", texto: "Embora o orçamento fosse apertado, a equipe concluiu a reforma sem atrasos.", categoria: "trabalho", nivel: 3 },
  { id: "cid-03", texto: "A conferência reuniu pesquisadores de doze países para discutir o clima.", categoria: "cidade", nivel: 3 },
  { id: "nat-03", texto: "Quem atravessa a ponte ao amanhecer vê a névoa cobrindo o rio inteiro.", categoria: "natureza", nivel: 3 },
];

export interface OpcoesCorrecao {
  /** true (padrão): "estação" ≠ "estacao". false: acentos ignorados. */
  acentos?: boolean;
}

export type TipoOperacao = "igual" | "substituicao" | "omissao" | "insercao";

export interface Operacao {
  tipo: TipoOperacao;
  esperado: string | null;
  ouvido: string | null;
}

export interface Correcao {
  referencia: string;
  transcricao: string;
  operacoes: Operacao[];
  palavrasReferencia: number;
  palavrasTranscricao: number;
  acertos: number;
  substituicoes: number;
  omissoes: number;
  insercoes: number;
  /** acertos / max(referência, transcrição), em % com 1 casa. */
  nota: number;
  /** Word Error Rate: (S+O+I)/referência, em % com 1 casa. */
  wer: number;
  precisao: number;
  revocacao: number;
  perfeita: boolean;
  palavrasErradas: string[];
}

const umDecimal = (n: number): number => Math.round(n * 10) / 10;

/** Quebra em palavras comparáveis: minúsculas, sem pontuação, hífen vira espaço. */
export function tokenizar(texto: string, acentos = true): string[] {
  let t = texto.toLowerCase().replace(/[-–—]/g, " ");
  t = t.replace(/[.,!?;:()"“”‘’«»…]/g, " ");
  if (!acentos) t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return t.split(/\s+/).filter((p) => p.length > 0);
}

/**
 * Corrige a transcrição contra a frase ditada, palavra a palavra.
 * Alinhamento ótimo (distância de edição em palavras): cada palavra vira
 * igual, substituição, omissão (ditada e não escrita) ou inserção (escrita
 * a mais). Empates resolvidos de forma determinística.
 */
export function corrigir(referencia: string, transcricao: string, opcoes: OpcoesCorrecao = {}): Correcao {
  const acentos = opcoes.acentos !== false;
  const ref = tokenizar(referencia, acentos);
  const tra = tokenizar(transcricao, acentos);
  if (ref.length === 0) throw new Error("frase de referência vazia");

  // dp[i][j] = custo mínimo alinhando ref[0..i) com tra[0..j)
  const dp: number[][] = Array.from({ length: ref.length + 1 }, (_, i) =>
    Array.from({ length: tra.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= ref.length; i++) {
    for (let j = 1; j <= tra.length; j++) {
      const troca = dp[i - 1][j - 1] + (ref[i - 1] === tra[j - 1] ? 0 : 1);
      dp[i][j] = Math.min(troca, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
    }
  }
  // Reconstrução de trás para frente, preferência: diagonal, omissão, inserção.
  const invertidas: Operacao[] = [];
  let i = ref.length;
  let j = tra.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (ref[i - 1] === tra[j - 1] ? 0 : 1)) {
      invertidas.push({
        tipo: ref[i - 1] === tra[j - 1] ? "igual" : "substituicao",
        esperado: ref[i - 1],
        ouvido: tra[j - 1],
      });
      i--; j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      invertidas.push({ tipo: "omissao", esperado: ref[i - 1], ouvido: null });
      i--;
    } else {
      invertidas.push({ tipo: "insercao", esperado: null, ouvido: tra[j - 1] });
      j--;
    }
  }
  const operacoes = invertidas.reverse();
  const conta = (t: TipoOperacao): number => operacoes.filter((o) => o.tipo === t).length;
  const acertos = conta("igual");
  const substituicoes = conta("substituicao");
  const omissoes = conta("omissao");
  const insercoes = conta("insercao");
  const nota = umDecimal((acertos / Math.max(ref.length, tra.length, 1)) * 100);
  return {
    referencia,
    transcricao,
    operacoes,
    palavrasReferencia: ref.length,
    palavrasTranscricao: tra.length,
    acertos,
    substituicoes,
    omissoes,
    insercoes,
    nota,
    wer: umDecimal(((substituicoes + omissoes + insercoes) / ref.length) * 100),
    precisao: tra.length === 0 ? 0 : umDecimal((acertos / tra.length) * 100),
    revocacao: umDecimal((acertos / ref.length) * 100),
    perfeita: substituicoes + omissoes + insercoes === 0,
    palavrasErradas: operacoes
      .filter((o) => o.tipo === "substituicao" || o.tipo === "omissao")
      .map((o) => o.esperado as string),
  };
}

export interface Tentativa {
  referencia: string;
  transcricao: string;
  categoria?: string;
  tempoSegundos?: number;
}

export interface Estatisticas {
  tentativas: number;
  perfeitas: number;
  notaMedia: number;
  melhorNota: number;
  werMedio: number;
  palavrasReferencia: number;
  acertos: number;
  substituicoes: number;
  omissoes: number;
  insercoes: number;
  /** palavras transcritas por minuto (só tentativas com tempo > 0); null sem tempos. */
  palavrasPorMinuto: number | null;
  /** sequência atual de frases perfeitas no fim da lista. */
  sequenciaPerfeitas: number;
  porCategoria: { categoria: string; tentativas: number; notaMedia: number }[];
  /** palavras mais erradas (substituição/omissão), até 5, desempate alfabético. */
  maisErradas: { palavra: string; vezes: number }[];
  correcoes: Correcao[];
}

export function estatisticas(tentativas: Tentativa[], opcoes: OpcoesCorrecao = {}): Estatisticas {
  if (!Array.isArray(tentativas) || tentativas.length === 0) {
    throw new Error("informe ao menos uma tentativa");
  }
  const correcoes = tentativas.map((t) => {
    if (typeof t?.referencia !== "string" || typeof t?.transcricao !== "string") {
      throw new Error("cada tentativa precisa de referencia e transcricao (texto)");
    }
    return corrigir(t.referencia, t.transcricao, opcoes);
  });
  const soma = (f: (c: Correcao) => number): number => correcoes.reduce((a, c) => a + f(c), 0);

  let sequencia = 0;
  for (let k = correcoes.length - 1; k >= 0 && correcoes[k].perfeita; k--) sequencia++;

  const cats = new Map<string, { n: number; nota: number }>();
  tentativas.forEach((t, idx) => {
    const nome = t.categoria ?? "sem categoria";
    const atual = cats.get(nome) ?? { n: 0, nota: 0 };
    atual.n++; atual.nota += correcoes[idx].nota;
    cats.set(nome, atual);
  });

  const erros = new Map<string, number>();
  for (const c of correcoes) for (const p of c.palavrasErradas) erros.set(p, (erros.get(p) ?? 0) + 1);

  const comTempo = tentativas
    .map((t, idx) => ({ tempo: t.tempoSegundos ?? 0, palavras: correcoes[idx].palavrasTranscricao }))
    .filter((t) => t.tempo > 0);
  const ppm = comTempo.length === 0
    ? null
    : umDecimal(comTempo.reduce((a, t) => a + t.palavras, 0) /
        (comTempo.reduce((a, t) => a + t.tempo, 0) / 60));

  return {
    tentativas: correcoes.length,
    perfeitas: correcoes.filter((c) => c.perfeita).length,
    notaMedia: umDecimal(soma((c) => c.nota) / correcoes.length),
    melhorNota: Math.max(...correcoes.map((c) => c.nota)),
    werMedio: umDecimal(
      ((soma((c) => c.substituicoes + c.omissoes + c.insercoes)) /
        soma((c) => c.palavrasReferencia)) * 100,
    ),
    palavrasReferencia: soma((c) => c.palavrasReferencia),
    acertos: soma((c) => c.acertos),
    substituicoes: soma((c) => c.substituicoes),
    omissoes: soma((c) => c.omissoes),
    insercoes: soma((c) => c.insercoes),
    palavrasPorMinuto: ppm,
    sequenciaPerfeitas: sequencia,
    porCategoria: [...cats.entries()]
      .map(([categoria, v]) => ({ categoria, tentativas: v.n, notaMedia: umDecimal(v.nota / v.n) }))
      .sort((a, b) => a.categoria.localeCompare(b.categoria, "pt-BR")),
    maisErradas: [...erros.entries()]
      .map(([palavra, vezes]) => ({ palavra, vezes }))
      .sort((a, b) => b.vezes - a.vezes || a.palavra.localeCompare(b.palavra, "pt-BR"))
      .slice(0, 5),
    correcoes,
  };
}

/** PRNG determinístico (mulberry32): mesma semente, mesma sequência de frases. */
export function sorteio(seed: number, filtro: { nivel?: number; categoria?: string } = {}, excluir: string[] = []): Frase {
  let pool = FRASES.filter(
    (f) => (filtro.nivel === undefined || f.nivel === filtro.nivel) &&
           (filtro.categoria === undefined || f.categoria === filtro.categoria),
  );
  if (pool.length === 0) throw new Error("nenhuma frase para esse filtro");
  const livres = pool.filter((f) => !excluir.includes(f.id));
  if (livres.length > 0) pool = livres;
  let a = seed >>> 0;
  const rand = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return pool[Math.floor(rand() * pool.length)];
}

export function frasePorId(id: string): Frase {
  const f = FRASES.find((x) => x.id === id);
  if (!f) throw new Error(`frase desconhecida: ${id}`);
  return f;
}

/** Sessão fixa da demo: mesmos números em qualquer máquina ou clone. */
export const DEMO_TENTATIVAS: Tentativa[] = [
  {
    referencia: "O trem chegou à estação antes do meio-dia.",
    transcricao: "o trem chegou à estação antes do meio-dia",
    categoria: "cotidiano",
    tempoSegundos: 24,
  },
  {
    referencia: "A biblioteca municipal abre aos sábados pela manhã.",
    transcricao: "a biblioteca municipal abre no sábado pela manhã",
    categoria: "cidade",
    tempoSegundos: 30,
  },
  {
    referencia: "A receita pede duas xícaras de farinha e uma pitada de sal.",
    transcricao: "a receita pede duas xícaras de farinha e pitada de sal",
    categoria: "culinária",
    tempoSegundos: 33,
  },
  {
    referencia: "O maestro pediu silêncio, ergueu a batuta e a orquestra começou a tocar.",
    transcricao: "o maestro pediu silêncio ergueu a batuta e a orquestra começou tocar",
    categoria: "música",
    tempoSegundos: 39,
  },
  {
    referencia: "O relatório precisa de revisão antes do envio.",
    transcricao: "o relatório precisa revisão antes do envio final",
    categoria: "trabalho",
    tempoSegundos: 20,
  },
];

export function demo(): Estatisticas {
  return estatisticas(DEMO_TENTATIVAS);
}
