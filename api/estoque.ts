// Casa Forte · estoque
// GET  /api/estoque          lista o estoque do visitante (cria o inicial na primeira vez)
// POST /api/estoque {item, acao: "repor" | "vender"}

import { corpo, erro, json, texto, visitante, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

interface Linha { item: string; qtd: number; minimo: number; }

const INICIAL: Linha[] = [
  { item: 'Cimento CP-II 50 kg', qtd: 8, minimo: 20 },
  { item: 'Areia média (m³)', qtd: 14, minimo: 6 },
  { item: 'Tijolo baiano (mil)', qtd: 3, minimo: 5 },
  { item: 'Vergalhão 3/8"', qtd: 96, minimo: 40 },
  { item: 'Argamassa AC-II', qtd: 31, minimo: 15 },
];

const CAMPOS = 'select=item,qtd,minimo&order=id';

async function listar(v: string): Promise<Linha[]> {
  const linhas = await db<Linha[]>(`estoque?visitante=${eq(v)}&${CAMPOS}`);
  if (linhas.length) return linhas;
  return db<Linha[]>(`estoque?${CAMPOS}`, {
    method: 'POST',
    body: INICIAL.map(l => ({ ...l, visitante: v })),
    prefer: 'return=representation',
  });
}

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    return json(await listar(v));
  } catch (e) {
    return erro('não deu para carregar o estoque', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ item?: unknown; acao?: unknown }>(req);
  const item = texto(dados?.item, 1, 60);
  const acao = dados?.acao;
  if (!item || (acao !== 'repor' && acao !== 'vender')) return erro('pedido inválido');

  try {
    const [atual] = await db<Linha[]>(`estoque?visitante=${eq(v)}&item=${eq(item)}&select=item,qtd,minimo`);
    if (!atual) return erro('item não encontrado', 404);
    const qtd = acao === 'repor' ? atual.minimo * 2 : Math.max(0, atual.qtd - 1);
    await db(`estoque?visitante=${eq(v)}&item=${eq(item)}`, {
      method: 'PATCH',
      body: { qtd, atualizado_em: new Date().toISOString() },
    });
    return json(await listar(v));
  } catch (e) {
    return erro('não deu para salvar', 500, e);
  }
}
