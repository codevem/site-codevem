// Acesso ao Supabase pela API REST (PostgREST) com a service key.
// A chave fica só nas variáveis de ambiente da Vercel e nunca vai para o navegador.

declare const process: { env: Record<string, string | undefined> };

const URL_BASE = process.env['SUPABASE_URL'];
const CHAVE = process.env['SUPABASE_SERVICE_KEY'];

export const bancoLigado = (): boolean => Boolean(URL_BASE && CHAVE);

export class ErroBanco extends Error {
  constructor(readonly status: number, readonly corpo: string) {
    super(`Supabase respondeu ${status}`);
  }
}

interface Opcoes {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Cabeçalho Prefer do PostgREST, ex.: "return=representation". */
  prefer?: string;
}

/** Chama /rest/v1/<caminho>. Ex.: db('estoque?visitante=eq.<id>&order=item'). */
export async function db<T = unknown>(caminho: string, { method = 'GET', body, prefer }: Opcoes = {}): Promise<T> {
  const r = await fetch(`${URL_BASE}/rest/v1/${caminho}`, {
    method,
    headers: {
      apikey: CHAVE!,
      // A chave antiga (service_role) é um JWT e vai também no Authorization.
      // A chave nova (sb_secret_...) não é JWT: vai só no apikey.
      ...(CHAVE!.startsWith('eyJ') ? { authorization: `Bearer ${CHAVE}` } : {}),
      'content-type': 'application/json',
      ...(prefer ? { prefer } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const txt = await r.text();
  if (!r.ok) throw new ErroBanco(r.status, txt);
  return (txt ? JSON.parse(txt) : null) as T;
}

/** Chama uma função SQL (RPC). */
export function rpc<T = unknown>(nome: string, args: Record<string, unknown> = {}): Promise<T> {
  return db<T>(`rpc/${nome}`, { method: 'POST', body: args });
}

/** Valor seguro para filtros do PostgREST (eq.<valor>). */
export const eq = (v: string | number): string => `eq.${encodeURIComponent(String(v))}`;
