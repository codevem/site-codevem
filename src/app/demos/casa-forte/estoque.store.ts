import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export interface LinhaEstoque { item: string; qtd: number; minimo: number; }

/** Estoque da Casa Forte. Usa /api/estoque quando o back-end está ligado; senão, dados locais. */
@Injectable({ providedIn: 'root' })
export class EstoqueStore {
  private readonly api = inject(Api);

  readonly linhas = signal<LinhaEstoque[]>([
    { item: 'Cimento CP-II 50 kg', qtd: 8, minimo: 20 },
    { item: 'Areia média (m³)', qtd: 14, minimo: 6 },
    { item: 'Tijolo baiano (mil)', qtd: 3, minimo: 5 },
    { item: 'Vergalhão 3/8"', qtd: 96, minimo: 40 },
    { item: 'Argamassa AC-II', qtd: 31, minimo: 15 },
  ]);
  readonly busca = signal('');
  /** Vendas dos últimos 6 meses, em mil reais. */
  readonly vendas = [42, 58, 51, 66, 73, 88];

  readonly filtradas = computed(() => {
    const termo = normalizar(this.busca());
    return this.linhas().filter(l => normalizar(l.item).includes(termo));
  });
  readonly emFalta = computed(() => this.linhas().filter(l => l.qtd < l.minimo).length);

  async carregar() {
    const r = await this.api.get<LinhaEstoque[]>('estoque');
    if (r) this.linhas.set(r);
  }

  async repor(item: string) {
    this.linhas.update(l => l.map(x => (x.item === item ? { ...x, qtd: x.minimo * 2 } : x)));
    const r = await this.api.post<LinhaEstoque[]>('estoque', { item, acao: 'repor' });
    if (r) this.linhas.set(r);
  }

  async vender(item: string) {
    this.linhas.update(l => l.map(x => (x.item === item ? { ...x, qtd: Math.max(0, x.qtd - 1) } : x)));
    const r = await this.api.post<LinhaEstoque[]>('estoque', { item, acao: 'vender' });
    if (r) this.linhas.set(r);
  }
}

/** "Areia Média" e "areia media" acham a mesma coisa. */
function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
