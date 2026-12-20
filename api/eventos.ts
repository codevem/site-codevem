// Contagem anônima de uso da vitrine: qual solução as pessoas abrem, quem toca no "Antes",
// quais stories assistem. Nada de dado pessoal: só tipo, alvo e horário.
// POST /api/eventos {tipo: "aba" | "antes" | "story" | "contato", alvo?: "agenda"}

import { corpo, erro, json, texto, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db } from './_lib/supabase.js';

const TIPOS = new Set(['aba', 'antes', 'story', 'contato']);

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const dados = await corpo<{ tipo?: unknown; alvo?: unknown }>(req, 300);
  const tipo = typeof dados?.tipo === 'string' && TIPOS.has(dados.tipo) ? dados.tipo : null;
  if (!tipo) return erro('evento inválido');
  const alvo = dados?.alvo === undefined ? null : texto(dados.alvo, 1, 40);
  try {
    await db('eventos', { method: 'POST', body: { tipo, alvo } });
    return json({ ok: true }, 201);
  } catch (e) {
    return erro('não registrou', 500, e);
  }
}
