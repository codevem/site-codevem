// Ajudantes das funções da Vercel: resposta JSON, visitante e leitura segura do corpo.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function json(dados: unknown, status = 200): Response {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/** Erro com mensagem curta para a tela. O detalhe fica só no log da Vercel. */
export function erro(mensagem: string, status = 400, detalhe?: unknown): Response {
  if (detalhe) console.error(mensagem, detalhe);
  return json({ erro: mensagem }, status);
}

/** Id aleatório que o navegador gera e manda em "x-visitante". Cada um só vê os próprios dados. */
export function visitante(req: Request): string | null {
  const v = req.headers.get('x-visitante') ?? '';
  return UUID.test(v) ? v.toLowerCase() : null;
}

/** Lê o corpo JSON com limite de tamanho. Devolve null se for grande demais ou inválido. */
export async function corpo<T>(req: Request, limite = 4000): Promise<T | null> {
  const bruto = await req.text();
  if (!bruto || bruto.length > limite) return null;
  try {
    const dados = JSON.parse(bruto);
    return dados && typeof dados === 'object' && !Array.isArray(dados) ? (dados as T) : null;
  } catch {
    return null;
  }
}

/** Texto limpo entre min e max caracteres, ou null. */
export function texto(v: unknown, min: number, max: number): string | null {
  if (typeof v !== 'string') return null;
  const t = v.replace(/\s+/g, ' ').trim();
  return t.length >= min && t.length <= max ? t : null;
}

/** Inteiro entre min e max, ou null. */
export function inteiro(v: unknown, min: number, max: number): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null;
}

/**
 * Só aceita escrita vinda do próprio site. Navegadores mandam "Origin" em POST;
 * se vier de outro domínio, a função recusa (evita que outro site use a nossa API).
 */
export function mesmaOrigem(req: Request): boolean {
  const origem = req.headers.get('origin');
  if (!origem) return true; // curl, testes e o cron não mandam Origin
  try {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host;
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}
