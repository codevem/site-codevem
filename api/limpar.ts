// Tarefa diária da Vercel (vercel.json > crons): apaga dados de demonstração antigos.
// A Vercel manda "Authorization: Bearer <CRON_SECRET>"; sem isso, ninguém mais chama.

import { erro, json } from './_lib/http.js';
import { bancoLigado, rpc } from './_lib/supabase.js';

declare const process: { env: Record<string, string | undefined> };

export async function GET(req: Request): Promise<Response> {
  const segredo = process.env['CRON_SECRET'];
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) return erro('sem permissão', 401);
  if (!bancoLigado()) return erro('sem-banco', 503);
  try {
    await rpc('limpar_demos');
    return json({ ok: true });
  } catch (e) {
    return erro('falhou', 500, e);
  }
}
