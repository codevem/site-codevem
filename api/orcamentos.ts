// OrçaJá · orçamento com link de aprovação (Elétrica Silva)
// GET  /api/orcamentos                                         últimos orçamentos do visitante
// POST /api/orcamentos {acao: "criar", cliente, itens: [{nome, qtd}]} → código do link
// POST /api/orcamentos {acao: "aprovar", codigo}               o cliente aprovou pelo link
// O total é sempre recalculado aqui: o navegador manda só nome e quantidade.

import { corpo, erro, inteiro, json, texto, visitante, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

/** Mesma tabela da tela (src/app/demos/orcaja/orcamento.store.ts). */
const PRECOS: Record<string, number> = {
  'Ponto de tomada': 85,
  'Troca de disjuntor': 120,
  'Luminária LED instalada': 65,
  'Instalação de chuveiro': 150,
  'Quadro de distribuição': 480,
};

interface Item { nome: string; qtd: number; preco: number; }
interface Orcamento { codigo: string; cliente: string; itens: Item[]; total: number | string; aprovado_em: string | null; criado_em: string; }

const CODIGO = /^[0-9a-f]{12}$/;

/** Confere cada item e devolve a lista com o preço do servidor, ou null. */
function conferir(bruto: unknown): Item[] | null {
  if (!Array.isArray(bruto) || !bruto.length || bruto.length > Object.keys(PRECOS).length) return null;
  const vistos = new Set<string>();
  const itens: Item[] = [];
  for (const i of bruto) {
    const nome = (i as { nome?: unknown })?.nome;
    const qtd = inteiro((i as { qtd?: unknown })?.qtd, 1, 99);
    if (typeof nome !== 'string' || !(nome in PRECOS) || qtd === null || vistos.has(nome)) return null;
    vistos.add(nome);
    itens.push({ nome, qtd, preco: PRECOS[nome] });
  }
  return itens;
}

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    const lista = await db<Orcamento[]>(
      `orcamentos?visitante=${eq(v)}&select=codigo,cliente,itens,total,aprovado_em,criado_em&order=criado_em.desc&limit=10`,
    );
    const aprovados = lista.filter(o => o.aprovado_em);
    return json({
      orcamentos: lista.map(o => ({ ...o, total: Number(o.total) })),
      aprovados: aprovados.length,
      valorAprovado: aprovados.reduce((s, o) => s + Number(o.total), 0),
    });
  } catch (e) {
    return erro('não deu para carregar os orçamentos', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ acao?: unknown; cliente?: unknown; itens?: unknown; codigo?: unknown }>(req);
  if (!dados) return erro('pedido inválido');

  try {
    if (dados.acao === 'criar') {
      const cliente = texto(dados.cliente, 1, 60);
      const itens = conferir(dados.itens);
      if (!cliente) return erro('nome do cliente inválido');
      if (!itens) return erro('itens inválidos');
      const total = itens.reduce((s, i) => s + i.preco * i.qtd, 0);

      const [novo] = await db<Orcamento[]>('orcamentos', {
        method: 'POST',
        body: { visitante: v, cliente, itens, total },
        prefer: 'return=representation',
      });
      return json({ codigo: novo.codigo, total });
    }

    if (dados.acao === 'aprovar') {
      const codigo = typeof dados.codigo === 'string' ? dados.codigo.toLowerCase() : '';
      if (!CODIGO.test(codigo)) return erro('código inválido');
      const atualizados = await db<Orcamento[]>(
        `orcamentos?visitante=${eq(v)}&codigo=${eq(codigo)}&aprovado_em=is.null`,
        { method: 'PATCH', body: { aprovado_em: new Date().toISOString() }, prefer: 'return=representation' },
      );
      if (!atualizados.length) return erro('orçamento não encontrado ou já aprovado', 404);
      return json({ aprovado: true, total: Number(atualizados[0].total) });
    }

    return erro('ação desconhecida');
  } catch (e) {
    return erro('não deu para salvar o orçamento', 500, e);
  }
}
