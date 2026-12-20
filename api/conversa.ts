// Clínica Sorriso · atendimento automático no chat
// GET  /api/conversa            quantas conversas e agendamentos este visitante já fez
// POST /api/conversa {texto}    → {resposta, agendou}
// As respostas seguem regras por assunto (horário, preço, convênio, endereço).
// Cada mensagem fica salva em "mensagens"; a limpeza diária apaga tudo.

import { corpo, erro, json, texto, visitante, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

/** Limite por visitante em 24 h, para ninguém encher o banco. */
const LIMITE_DIA = 60;

interface Regra { teste: RegExp; resposta: string; agenda?: boolean; }

const REGRAS: Regra[] = [
  { teste: /\b(9h|10h30|nove|dez e meia)\b/i, resposta: 'Fechado! Sábado {hora} com a Dra. Paula. Te mando um lembrete na sexta ✅', agenda: true },
  { teste: /marcar|agendar|limpeza|consulta|hor[aá]rio|s[aá]bado/i, resposta: 'Tenho sábado 9h ou 10h30 com a Dra. Paula. Qual fica melhor?' },
  { teste: /quanto|pre[cç]o|valor|custa/i, resposta: 'A limpeza sai R$ 180 e dá pra parcelar em 3×. Posso reservar um horário?' },
  { teste: /conv[eê]nio|plano/i, resposta: 'Atendemos Odontoprev, Amil Dental e SulAmérica. Qual é o seu?' },
  { teste: /endere[cç]o|onde|fica|chegar/i, resposta: 'Ficamos na Av. Rondon Pacheco, 1200, sala 304, em Uberlândia.' },
  { teste: /dor|urg[eê]ncia|emerg[eê]ncia|quebrou/i, resposta: 'Sinto muito! Para urgência a Dra. Paula tem encaixe hoje às 17h. Quer que eu reserve?' },
  { teste: /obrigad|valeu|ok|beleza/i, resposta: 'Por nada! Qualquer coisa é só chamar aqui, a gente responde a qualquer hora 😊' },
];

const PADRAO = 'Posso te ajudar a marcar uma consulta, ver preços ou convênios. O que você precisa?';

function responder(t: string): { resposta: string; agendou: boolean } {
  const regra = REGRAS.find(r => r.teste.test(t));
  if (!regra) return { resposta: PADRAO, agendou: false };
  const hora = /10h30|dez e meia/i.test(t) ? '10h30' : '9h';
  return { resposta: regra.resposta.replace('{hora}', hora), agendou: !!regra.agenda };
}

const desde24h = () => new Date(Date.now() - 864e5).toISOString();

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    const lista = await db<{ de: string; texto: string }[]>(
      `mensagens?visitante=${eq(v)}&select=de,texto&order=criado_em.asc&limit=200`,
    );
    const agendou = lista.filter(m => m.de === 'b' && m.texto.startsWith('Fechado')).length;
    return json({ mensagens: lista.length, agendados: agendou });
  } catch (e) {
    return erro('não deu para carregar a conversa', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ texto?: unknown }>(req, 1000);
  const t = texto(dados?.texto, 1, 300);
  if (!t) return erro('mensagem vazia ou longa demais');

  try {
    const recentes = await db<{ id: number }[]>(
      `mensagens?visitante=${eq(v)}&criado_em=gte.${encodeURIComponent(desde24h())}&select=id&limit=${LIMITE_DIA + 1}`,
    );
    if (recentes.length >= LIMITE_DIA) return erro('muitas mensagens hoje, tente amanhã', 429);

    const r = responder(t);
    await db('mensagens', {
      method: 'POST',
      body: [
        { visitante: v, de: 'c', texto: t },
        { visitante: v, de: 'b', texto: r.resposta },
      ],
    });
    return json(r);
  } catch (e) {
    return erro('não deu para responder agora', 500, e);
  }
}
