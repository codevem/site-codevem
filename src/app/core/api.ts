import { Injectable, signal } from '@angular/core';

const CHAVE_VISITANTE = 'codevem.visitante';

/** Id aleatório deste navegador. A API usa para separar os dados de cada visitante. */
function obterVisitante(): string {
  try {
    const salvo = localStorage.getItem(CHAVE_VISITANTE);
    if (salvo) return salvo;
    const novo = crypto.randomUUID();
    localStorage.setItem(CHAVE_VISITANTE, novo);
    return novo;
  } catch {
    return crypto.randomUUID();
  }
}

/**
 * Cliente das funções em /api.
 * Se o back-end não estiver ligado (sem Supabase, ou rodando só o `ng serve`),
 * marca `online` como false e devolve null: cada protótipo segue com os dados locais.
 */
@Injectable({ providedIn: 'root' })
export class Api {
  readonly visitante = obterVisitante();
  /** null = ainda não sabe; true = API respondeu; false = usando dados locais. */
  readonly online = signal<boolean | null>(null);

  get<T>(rota: string): Promise<T | null> {
    return this.chamar<T>(rota, { method: 'GET' });
  }

  post<T>(rota: string, corpo: unknown): Promise<T | null> {
    return this.chamar<T>(rota, { method: 'POST', body: JSON.stringify(corpo) });
  }

  private async chamar<T>(rota: string, init: RequestInit): Promise<T | null> {
    if (this.online() === false) return null;
    const controle = new AbortController();
    const prazo = setTimeout(() => controle.abort(), 5000);
    try {
      const r = await fetch(`/api/${rota}`, {
        ...init,
        signal: controle.signal,
        headers: { 'content-type': 'application/json', 'x-visitante': this.visitante },
      });
      const tipo = r.headers.get('content-type') ?? '';
      if (!tipo.includes('application/json')) {
        this.online.set(false); // não existe API aqui (ex.: ng serve)
        return null;
      }
      if (r.status === 503) {
        this.online.set(false); // API existe, mas o banco não foi configurado
        return null;
      }
      if (!r.ok) return null; // erro pontual: mantém online e tenta de novo depois
      this.online.set(true);
      return (await r.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(prazo);
    }
  }
}
