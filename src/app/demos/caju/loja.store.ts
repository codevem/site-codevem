import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export interface Produto { nome: string; preco: number; cor: string; icone: string; }

/** Catálogo do Ateliê Caju. A API tem a mesma tabela e recalcula o total. */
export const PRODUTOS: Produto[] = [
  { nome: 'Vestido linho', preco: 189, cor: '#F3B9A2', icone: 'apparel' },
  { nome: 'Camisa listrada', preco: 129, cor: '#BCCBFF', icone: 'checkroom' },
  { nome: 'Saia midi', preco: 149, cor: '#D9F28A', icone: 'styler' },
  { nome: 'Blusa tricô', preco: 119, cor: '#F5DDA4', icone: 'checkroom' },
  { nome: 'Calça pantalona', preco: 169, cor: '#D3C3F2', icone: 'apparel' },
  { nome: 'Cropped canelado', preco: 79, cor: '#A8E3CF', icone: 'styler' },
];

type Etapa = 'sacola' | 'pix' | 'pago';

/** Loja: escolhe, paga no Pix e o pedido chega pronto. */
@Injectable({ providedIn: 'root' })
export class LojaStore {
  private readonly api = inject(Api);

  readonly sacola = signal<string[]>(['Saia midi', 'Vestido linho']);
  readonly etapa = signal<Etapa>('sacola');
  readonly pix = signal('');
  readonly vendidos = signal(0);
  private pedidoId: number | null = null;

  readonly total = computed(() => this.sacola().reduce((s, n) => s + (PRODUTOS.find(p => p.nome === n)?.preco ?? 0), 0));

  tem(nome: string) {
    return this.sacola().includes(nome);
  }

  alternar(nome: string) {
    if (this.etapa() !== 'sacola') this.recomecar();
    this.sacola.update(l => (l.includes(nome) ? l.filter(n => n !== nome) : [...l, nome]));
  }

  recomecar() {
    this.etapa.set('sacola');
    this.pix.set('');
    this.pedidoId = null;
  }

  /** Cria o pedido e mostra o código Pix de demonstração. */
  async pagarNoPix() {
    if (!this.sacola().length) return;
    this.etapa.set('pix');
    const r = await this.api.post<{ id: number; pix: string }>('loja', { acao: 'criar', itens: this.sacola() });
    this.pedidoId = r?.id ?? null;
    this.pix.set(r?.pix ?? `PIX-DEMO|ATELIE-CAJU|${this.total().toFixed(2)}`);
  }

  /** Simula o banco avisando que o Pix caiu. */
  async confirmar() {
    this.etapa.set('pago');
    this.vendidos.update(n => n + 1);
    if (this.pedidoId !== null) {
      const r = await this.api.post<{ pagos: number }>('loja', { acao: 'pagar', id: this.pedidoId });
      if (r) this.vendidos.set(r.pagos);
    }
  }
}
