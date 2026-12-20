// Agendaí · Studio Bella
// GET  /api/agenda                                   horários ocupados do próximo sábado
// POST /api/agenda {acao: "marcar", profissional, hora}
// POST /api/agenda {acao: "cancelar"}
// O banco tem UNIQUE (visitante, profissional, dia, hora): dois clientes nunca pegam o mesmo horário.

import { corpo, erro, json, visitante, mesmaOrigem } from './_lib/http.js';
import { ErroBanco, bancoLigado, db, eq } from './_lib/supabase.js';

export const PROFISSIONAIS = ['Bia', 'Carol', 'Duda'];
export const HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
const VOCE = 'Você';

const OCUPADOS_INICIAIS: [string, string, string][] = [
  ['Bia', '09:00', 'Lara'], ['Bia', '14:00', 'Paula'], ['Bia', '16:00', 'Sofia'],
  ['Carol', '10:00', 'Jéssica'], ['Carol', '11:00', 'Nina'],
  ['Duda', '09:00', 'Rita'], ['Duda', '15:00', 'Ana'],
];

interface Linha { profissional: string; hora: string; cliente: string; }

/** Próximo sábado (ou hoje, se for sábado), no fuso de Brasília. */
export function proximoSabado(agora = new Date()): string {
  const br = new Date(agora.getTime() - 3 * 3600_000);
  const falta = (6 - br.getUTCDay() + 7) % 7;
  br.setUTCDate(br.getUTCDate() + falta);
  return br.toISOString().slice(0, 10);
}

async function listar(v: string, dia: string) {
  let linhas = await db<Linha[]>(`agendamentos?visitante=${eq(v)}&dia=${eq(dia)}&select=profissional,hora,cliente`);
  if (!linhas.length) {
    await db('agendamentos', {
      method: 'POST',
      body: OCUPADOS_INICIAIS.map(([profissional, hora, cliente]) => ({ visitante: v, dia, profissional, hora, cliente })),
    });
    linhas = await db<Linha[]>(`agendamentos?visitante=${eq(v)}&dia=${eq(dia)}&select=profissional,hora,cliente`);
  }
  const hhmm = (h: string) => h.slice(0, 5);
  const meu = linhas.find(l => l.cliente === VOCE);
  return {
    dia,
    ocupados: linhas.filter(l => l.cliente !== VOCE).map(l => ({ ...l, hora: hhmm(l.hora) })),
    meu: meu ? { profissional: meu.profissional, hora: hhmm(meu.hora) } : null,
  };
}

export async function GET(req: Request): Promise<Response> {
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  try {
    return json(await listar(v, proximoSabado()));
  } catch (e) {
    return erro('não deu para carregar a agenda', 500, e);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const v = visitante(req);
  if (!v) return erro('visitante inválido');
  const dados = await corpo<{ acao?: unknown; profissional?: unknown; hora?: unknown }>(req);
  if (!dados) return erro('pedido inválido');
  const dia = proximoSabado();
  const doVisitante = `agendamentos?visitante=${eq(v)}&dia=${eq(dia)}&cliente=${eq(VOCE)}`;

  try {
    if (dados.acao === 'cancelar') {
      await db(doVisitante, { method: 'DELETE' });
      return json(await listar(v, dia));
    }

    if (dados.acao === 'marcar') {
      const profissional = String(dados.profissional ?? '');
      const hora = String(dados.hora ?? '');
      if (!PROFISSIONAIS.includes(profissional) || !HORAS.includes(hora)) return erro('horário inválido');
      const antes = await listar(v, dia); // garante a agenda inicial antes de marcar
      if (antes.meu?.profissional === profissional && antes.meu.hora === hora) return json(antes);
      try {
        await db('agendamentos', { method: 'POST', body: { visitante: v, dia, profissional, hora, cliente: VOCE } });
      } catch (e) {
        // PostgREST responde 409 quando o UNIQUE barra: alguém já pegou esse horário
        if (e instanceof ErroBanco && e.status === 409) return json({ erro: 'horário ocupado', ...antes }, 409);
        throw e;
      }
      // um horário por cliente: remarcar apaga o anterior só depois que o novo foi garantido
      if (antes.meu) {
        await db(`${doVisitante}&profissional=${eq(antes.meu.profissional)}&hora=${eq(antes.meu.hora)}`, { method: 'DELETE' });
      }
      return json(await listar(v, dia));
    }

    return erro('ação desconhecida');
  } catch (e) {
    return erro('não deu para salvar o horário', 500, e);
  }
}
