// Marmita da Nega · pedidos
// GET  /api/pedidos                         últimos pedidos + faturado do dia
// POST /api/pedidos {acao: "pedir", itens: {"Frango grelhado": 2}}
// POST /api/pedidos {acao: "avancar", numero: 214}
// O preço vem SEMPRE do cardápio daqui, nunca do navegador.

import { corpo, erro, inteiro, json, visitante, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

const CARDAPIO: Record<string, number> = {
  'Frango grelhado': 22,
  'Feijoada P': 26,
  'Marmita fit': 24,
};
const FATURADO_ANTES = 268; // vendas da manhã, antes do primeiro pedido da demonstração

interface Pedido { numero: number; cliente: string; itens: string; total: number; status: number; criado_em: string; }

const minutosAtras = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

async function semear(v: string): Promise<void> {
  await db('pedidos', {
    method: 'POST',
    body: [
      { visitante: v, numero: 211, cliente: 'Bruno L.', itens: '1× Frango grelhado', total: 22, status: 2, criado_em: minutosAtras(21) },
      { visitante: v, numero: 212, cliente: 'Aline T.', itens: '3× Marmita fit', total: 72, status: 2, criado_em: minutosAtras(14) },
      { visitante: v, numero: 213, cliente: 'Rafael S.', itens: '1× Feijoada P', total: 26, status: 1, criado_em: minutosAtras(7) },
    ],
  });
}

async function resumo(v: string) {
  const todos = await db<Pedido[]>(`pedidos?visitante=${eq(v)}&select=numero,cliente,itens,total,status,criado_em&order=numero.desc`);
  if (!todos.length) {
    await semear(v);
    return resumo(v);
  }
  const faturado = FATURADO_ANTES + todos.reduce((s, p) => s + Number(p.total), 0);
  return { pedidos: todos.slice(0, 5), faturado };
}

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    return json(await resumo(v));
  } catch (e) {
    return erro('não deu para carregar os pedidos', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ acao?: unknown; itens?: unknown; numero?: unknown }>(req);
  if (!dados) return erro('pedido inválido');

  try {
    if (dados.acao === 'pedir') {
      const itens = dados.itens;
      if (!itens || typeof itens !== 'object') return erro('pedido vazio');
      const linhas: string[] = [];
      let total = 0;
      for (const [nome, qtd] of Object.entries(itens as Record<string, unknown>)) {
        const q = inteiro(qtd, 0, 20);
        if (q === null || !(nome in CARDAPIO)) return erro('item inválido');
        if (q > 0) {
          linhas.push(`${q}× ${nome}`);
          total += q * CARDAPIO[nome];
        }
      }
      if (!linhas.length) return erro('pedido vazio');

      // limite simples para a demonstração não virar spam
      const atual = await resumo(v);
      const ultimo = atual.pedidos[0]?.numero ?? 210;
      if (ultimo > 400) return erro('limite de pedidos da demonstração', 429);

      await db('pedidos', {
        method: 'POST',
        body: { visitante: v, numero: ultimo + 1, cliente: 'Você', itens: linhas.join(' + ').slice(0, 200), total, status: 0 },
      });
      return json(await resumo(v));
    }

    if (dados.acao === 'avancar') {
      const numero = inteiro(dados.numero, 1, 100000);
      if (numero === null) return erro('número inválido');
      const [p] = await db<Pedido[]>(`pedidos?visitante=${eq(v)}&numero=${eq(numero)}&select=status`);
      if (!p) return erro('pedido não encontrado', 404);
      await db(`pedidos?visitante=${eq(v)}&numero=${eq(numero)}`, { method: 'PATCH', body: { status: (p.status + 1) % 3 } });
      return json(await resumo(v));
    }

    return erro('ação desconhecida');
  } catch (e) {
    return erro('não deu para salvar o pedido', 500, e);
  }
}
