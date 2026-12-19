import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export interface ItemCardapio { nome: string; preco: number; }
export interface Pedido { numero: number; cliente: string; itens: string; total: number; status: 0 | 1 | 2; hora: string; }

export const STATUS = ['Novo', 'Em preparo', 'Saiu p/ entrega'] as const;

/** Formato que vem de /api/pedidos. */
interface RespostaApi {
  faturado: number;
  pedidos: { numero: number; cliente: string; itens: string; total: number | string; status: number; criado_em: string }[];
}

/**
 * Estado da Marmita da Nega.
 * Com o back-end ligado, os pedidos ficam no Supabase e o painel se atualiza sozinho a cada 4 s
 * (abra o site em duas abas: o pedido feito numa aparece na outra).
 * Sem back-end, tudo funciona igual com dados locais.
 */
@Injectable({ providedIn: 'root' })
export class MarmitaStore {
  private readonly api = inject(Api);
  private relogio: ReturnType<typeof setInterval> | null = null;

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
  /** true quando os dados vêm do banco. */
  readonly aoVivo = computed(() => this.api.online() === true);

  readonly totalCarrinho = computed(() =>
    this.cardapio.reduce((s, i) => s + i.preco * (this.carrinho()[i.nome] ?? 0), 0),
  );
  readonly emAberto = computed(() => this.pedidos().filter(p => p.status < 2).length);
  readonly totalPedidos = computed(() => (this.pedidos()[0]?.numero ?? 200) - 200);

  /** Liga a atualização automática do painel. Chamar ao abrir a tela. */
  ligar() {
    void this.carregar();
    this.relogio ??= setInterval(() => {
      if (document.visibilityState === 'visible' && this.api.online()) void this.carregar();
    }, 4000);
  }

  desligar() {
    if (this.relogio) clearInterval(this.relogio);
    this.relogio = null;
  }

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

  async pedir() {
    const itens = this.resumoCarrinho();
    if (!itens) return;
    const carrinho = this.carrinho();
    // mostra na hora (otimista) e confirma com o servidor
    const numero = (this.pedidos()[0]?.numero ?? 200) + 1;
    this.pedidos.update(l => [{ numero, cliente: 'Você', itens, total: this.totalCarrinho(), status: 0 as const, hora: agora() }, ...l].slice(0, 5));
    this.faturado.update(f => f + this.totalCarrinho());
    this.carrinho.set({});
    this.aplicar(await this.api.post<RespostaApi>('pedidos', { acao: 'pedir', itens: carrinho }));
  }

  async avancar(numero: number) {
    this.pedidos.update(l => l.map(p => (p.numero === numero ? { ...p, status: ((p.status + 1) % 3) as Pedido['status'] } : p)));
    this.aplicar(await this.api.post<RespostaApi>('pedidos', { acao: 'avancar', numero }));
  }

  private async carregar() {
    this.aplicar(await this.api.get<RespostaApi>('pedidos'));
  }

  private aplicar(r: RespostaApi | null) {
    if (!r) return;
    this.faturado.set(Number(r.faturado));
    this.pedidos.set(
      r.pedidos.map(p => ({
        numero: p.numero,
        cliente: p.cliente,
        itens: p.itens,
        total: Number(p.total),
        status: (p.status % 3) as Pedido['status'],
        hora: agora(new Date(p.criado_em)),
      })),
    );
  }
}

export function agora(d = new Date()): string {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}
