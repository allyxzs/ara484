// Servidor local do Ditado: só 127.0.0.1, API JSON com 200/400/404/405.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { corrigir, estatisticas, frasePorId, sorteio, tokenizar, FRASES, demo, type Tentativa } from "./ditado.ts";
import { PAGINA } from "./pagina.ts";

export const PORTA_PADRAO = 4840;

function json(res: ServerResponse, status: number, corpo: unknown): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(texto);
}

async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 65536) throw new Error("corpo grande demais (máx. 64 KiB)");
    partes.push(parte as Buffer);
  }
  const texto = Buffer.concat(partes).toString("utf-8");
  if (!texto.trim()) throw new Error("corpo JSON vazio");
  try {
    return JSON.parse(texto);
  } catch {
    throw new Error("JSON inválido no corpo");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const rota = url.pathname;
    try {
      if (rota === "/") {
        if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return res.end(PAGINA);
      }
      if (rota === "/api/saude") {
        if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
        return json(res, 200, { ok: true, agente: "ARA 484 Ditado", frases: FRASES.length, porta: PORTA_PADRAO });
      }
      if (rota === "/api/frases") {
        if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
        const nivel = url.searchParams.get("nivel");
        const categoria = url.searchParams.get("categoria");
        const lista = FRASES.filter(
          (f) => (!nivel || f.nivel === Number(nivel)) && (!categoria || f.categoria === categoria),
        ).map((f) => ({ id: f.id, categoria: f.categoria, nivel: f.nivel, palavras: tokenizar(f.texto).length }));
        return json(res, 200, { total: lista.length, frases: lista });
      }
      if (rota === "/api/sorteio") {
        if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
        const seedBruto = url.searchParams.get("seed");
        const seed = seedBruto === null ? 484 : Number(seedBruto);
        if (!Number.isFinite(seed)) return json(res, 400, { erro: "seed precisa ser número" });
        const nivelBruto = url.searchParams.get("nivel");
        const nivel = nivelBruto === null ? undefined : Number(nivelBruto);
        if (nivel !== undefined && ![1, 2, 3].includes(nivel)) {
          return json(res, 400, { erro: "nivel precisa ser 1, 2 ou 3" });
        }
        const excluir = (url.searchParams.get("excluir") ?? "").split(",").filter(Boolean);
        // O texto vai para o navegador local ditar (speechSynthesis) e fica
        // oculto na tela até a correção — nada sai da máquina.
        const f = sorteio(seed, { nivel, categoria: url.searchParams.get("categoria") ?? undefined }, excluir);
        return json(res, 200, { ...f, palavras: tokenizar(f.texto).length });
      }
      if (rota === "/api/demo") {
        if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
        return json(res, 200, demo());
      }
      if (rota === "/api/corrigir") {
        if (req.method !== "POST") return json(res, 405, { erro: "use POST" });
        const corpo = (await lerCorpo(req)) as Record<string, unknown>;
        const referencia = typeof corpo.id === "string"
          ? frasePorId(corpo.id).texto
          : corpo.referencia;
        if (typeof referencia !== "string" || typeof corpo.transcricao !== "string") {
          return json(res, 400, { erro: "informe id ou referencia, e transcricao (texto)" });
        }
        return json(res, 200, corrigir(referencia, corpo.transcricao, { acentos: corpo.acentos !== false }));
      }
      if (rota === "/api/estatisticas") {
        if (req.method !== "POST") return json(res, 405, { erro: "use POST" });
        const corpo = (await lerCorpo(req)) as Record<string, unknown>;
        if (!Array.isArray(corpo.tentativas)) {
          return json(res, 400, { erro: "informe tentativas: [{referencia, transcricao, ...}]" });
        }
        return json(res, 200, estatisticas(corpo.tentativas as Tentativa[], { acentos: corpo.acentos !== false }));
      }
      return json(res, 404, { erro: `rota não encontrada: ${rota}` });
    } catch (e) {
      return json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 484 Ditado em http://127.0.0.1:${porta} (só nesta máquina, Ctrl+C para parar)`);
  });
  return servidor;
}
