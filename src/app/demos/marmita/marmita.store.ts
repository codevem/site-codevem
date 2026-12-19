import { Injectable, computed, signal } from '@angular/core';

export interface ItemCardapio { nome: string; preco: number; }
export interface Pedido { numero: number; cliente: string; itens: string; total: number; status: 0 | 1 | 2; hora: string; }

export const STATUS = ['Novo', 'Em preparo', 'Saiu p/ entrega'] as const;

/** Estado da Marmita da Nega. Por enquanto tudo local; a API entra na próxima tarefa. */
@Injectable({ providedIn: 'root' })
export class MarmitaStore {
  readonly cardapio: ItemCardapio[] = [
    { nome: 'Frango grelhado', preco: 22 },
    { nome: 'Feijoada P', preco: 26 },
    { nome: 'Marmita fit', preco: 24 },
  ];

  readonly carrinho = signal<Record<string, number>>({ 'Frango grelhado': 1, 'Marmita fit': 1 });
  readonly pedidos = signal<Pedido[]>([
    { numero: 213, cliente: 'Rafael S.', itens: '1× Feijoada P', total: 26, status: 1, hora: '11:38' },
    { numero: 212, cliente: 'Aline T.', itens: '3× Marmita fit', total: 72, status: 2, hora: '11:31' },
    { numero: 211, cliente: 'Bruno L.', itens: '1× Frango grelhado', total: 22, status: 2, hora: '11:24' },
  ]);
  readonly faturado = signal(388);

  readonly totalCarrinho = computed(() =>
    this.cardapio.reduce((s, i) => s + i.preco * (this.carrinho()[i.nome] ?? 0), 0),
  );
  readonly emAberto = computed(() => this.pedidos().filter(p => p.status < 2).length);
  readonly totalPedidos = computed(() => (this.pedidos()[0]?.numero ?? 200) - 200);

  adicionar(nome: string) {
    this.carrinho.update(c => ({ ...c, [nome]: (c[nome] ?? 0) + 1 }));
  }

  /** Texto "1× Frango + 2× Fit" do carrinho atual. */
  resumoCarrinho(): string {
    return Object.entries(this.carrinho())
      .filter(([, q]) => q > 0)
      .map(([n, q]) => `${q}× ${n}`)
      .join(' + ');
  }

  pedir() {
    const itens = this.resumoCarrinho();
    if (!itens) return;
    const numero = (this.pedidos()[0]?.numero ?? 200) + 1;
    this.pedidos.update(l => [{ numero, cliente: 'Você', itens, total: this.totalCarrinho(), status: 0 as const, hora: agora() }, ...l].slice(0, 5));
    this.faturado.update(f => f + this.totalCarrinho());
    this.carrinho.set({});
  }

  avancar(numero: number) {
    this.pedidos.update(l => l.map(p => (p.numero === numero ? { ...p, status: ((p.status + 1) % 3) as Pedido['status'] } : p)));
  }
}

export function agora(d = new Date()): string {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}
