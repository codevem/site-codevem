// Formulário de contato: salva no Supabase e avisa a codevem por e-mail (Resend).
// POST /api/contato {nome, whatsapp, negocio?, solucao?, dor, origem?, site?}
// "site" é um campo escondido (pega-robô): gente de verdade deixa vazio.

import { corpo, erro, json, texto, mesmaOrigem } from './_lib/http.js';
import { bancoLigado, db, eq } from './_lib/supabase.js';

declare const process: { env: Record<string, string | undefined> };

const SOLUCOES = new Set(['app', 'sistema', 'agenda', 'orcamento', 'loja', 'automacao', 'outro']);

interface Entrada { nome?: unknown; whatsapp?: unknown; negocio?: unknown; solucao?: unknown; dor?: unknown; origem?: unknown; site?: unknown; }

const escapar = (t: string) => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function avisarPorEmail(c: Record<string, string | null>): Promise<boolean> {
  const chave = process.env['RESEND_API_KEY'];
  const para = process.env['CONTATO_EMAIL'];
  if (!chave || !para) return false;
  const linhas = [
    ['Nome', c['nome']], ['WhatsApp', c['whatsapp']], ['Negócio', c['negocio']],
    ['Solução', c['solucao']], ['Veio de', c['origem']], ['Dor', c['dor']],
  ].filter(([, v]) => v) as [string, string][];
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: process.env['RESEND_FROM'] ?? 'codevem <onboarding@resend.dev>',
      to: [para],
      subject: `Contato novo pelo site: ${c['nome']}`,
      html: `<h2 style="font-family:sans-serif">Contato novo pelo site</h2><table style="font-family:sans-serif;font-size:15px">${linhas
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#55607a">${k}</td><td style="padding:4px 0">${escapar(v)}</td></tr>`)
        .join('')}</table><p style="font-family:sans-serif"><a href="https://wa.me/55${c['whatsapp']}">Responder no WhatsApp</a></p>`,
    }),
  });
  if (!r.ok) console.error('Resend respondeu', r.status, await r.text());
  return r.ok;
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erro('origem não permitida', 403);
  if (!bancoLigado()) return erro('sem-banco', 503);
  const d = await corpo<Entrada>(req, 3000);
  if (!d) return erro('formulário inválido');
  if (typeof d.site === 'string' && d.site.trim()) return json({ ok: true }); // robô: finge que deu certo

  const nome = texto(d.nome, 2, 80);
  const whatsapp = typeof d.whatsapp === 'string' ? d.whatsapp.replace(/\D/g, '') : '';
  const dor = texto(d.dor, 5, 1000);
  if (!nome) return erro('Escreva seu nome.');
  if (!/^[0-9]{10,11}$/.test(whatsapp)) return erro('Confira o WhatsApp com DDD.');
  if (!dor) return erro('Conte um pouco da dor do seu negócio.');
  const negocio = d.negocio ? texto(d.negocio, 1, 80) : null;
  const solucao = typeof d.solucao === 'string' && SOLUCOES.has(d.solucao) ? d.solucao : null;
  const origem = d.origem ? texto(d.origem, 1, 60) : null;

  try {
    // no máximo 3 envios por WhatsApp em 24 h
    const ontem = new Date(Date.now() - 86_400_000).toISOString();
    const recentes = await db<unknown[]>(`contatos?whatsapp=${eq(whatsapp)}&criado_em=gte.${encodeURIComponent(ontem)}&select=id`);
    if (recentes.length >= 3) return erro('Já recebemos sua mensagem. A gente responde em breve!', 429);

    const contato = { nome, whatsapp, negocio, solucao, dor, origem };
    await db('contatos', { method: 'POST', body: contato });
    await db('eventos', { method: 'POST', body: { tipo: 'contato', alvo: solucao } }).catch(() => {});
    const avisou = await avisarPorEmail(contato).catch(e => (console.error(e), false));
    return json({ ok: true, avisou }, 201);
  } catch (e) {
    return erro('Não deu para enviar agora. Tente de novo em instantes.', 500, e);
  }
}
