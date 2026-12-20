// Ateliê Caju · loja online com Pix simulado
// GET  /api/loja                                  pedidos do visitante (quantos e quanto vendeu)
// POST /api/loja {acao: "criar", itens: ["Saia midi", "Vestido linho"]}  → total + código Pix de DEMONSTRAÇÃO
// POST /api/loja {acao: "pagar", id}              simula o banco confirmando o Pix
// Nada aqui movimenta dinheiro: o código é só um texto de exemplo.

import { corpo, erro, inteiro, json, visitante, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

const CATALOGO: Record<string, number> = {
  'Vestido linho': 189,
  'Camisa listrada': 129,
  'Saia midi': 149,
  'Blusa tricô': 119,
  'Calça pantalona': 169,
  'Cropped canelado': 79,
};

interface PedidoLoja { id: number; itens: string[]; total: number | string; pix_txid: string; pago_em: string | null; }

const pixDemo = (txid: string, total: number) => `PIX-DEMO|ATELIE-CAJU|${total.toFixed(2)}|${txid.toUpperCase()}`;

async function resumo(v: string) {
  const lista = await db<PedidoLoja[]>(`pedidos_loja?visitante=${eq(v)}&select=id,itens,total,pix_txid,pago_em&order=id.desc&limit=20`);
  const pagos = lista.filter(p => p.pago_em);
  return { pedidos: lista.length, pagos: pagos.length, vendido: pagos.reduce((s, p) => s + Number(p.total), 0) };
}

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    return json(await resumo(v));
  } catch (e) {
    return erro('não deu para carregar a loja', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ acao?: unknown; itens?: unknown; id?: unknown }>(req);
  if (!dados) return erro('pedido inválido');

  try {
    if (dados.acao === 'criar') {
      const itens = dados.itens;
      if (!Array.isArray(itens) || !itens.length || itens.length > 20) return erro('sacola vazia');
      if (!itens.every(i => typeof i === 'string' && i in CATALOGO)) return erro('produto inválido');
      const total = (itens as string[]).reduce((s, i) => s + CATALOGO[i], 0);

      const [novo] = await db<PedidoLoja[]>('pedidos_loja', {
        method: 'POST',
        body: { visitante: v, itens, total },
        prefer: 'return=representation',
      });
      return json({ id: novo.id, total, pix: pixDemo(novo.pix_txid, total) });
    }

    if (dados.acao === 'pagar') {
      const id = inteiro(dados.id, 1, Number.MAX_SAFE_INTEGER);
      if (id === null) return erro('pedido inválido');
      const atualizados = await db<PedidoLoja[]>(`pedidos_loja?visitante=${eq(v)}&id=${eq(id)}&pago_em=is.null`, {
        method: 'PATCH',
        body: { pago_em: new Date().toISOString() },
        prefer: 'return=representation',
      });
      if (!atualizados.length) return erro('pedido não encontrado ou já pago', 404);
      return json({ pago: true, ...(await resumo(v)) });
    }

    return erro('ação desconhecida');
  } catch (e) {
    return erro('não deu para salvar o pedido', 500, e);
  }
}
