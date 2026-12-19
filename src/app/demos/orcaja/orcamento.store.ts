import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export interface Servico { nome: string; preco: number; }
export interface ItemOrcamento extends Servico { qtd: number; }

/** Tabela de preços da Elétrica Silva. A API usa a mesma tabela para recalcular o total. */
export const SERVICOS: Servico[] = [
  { nome: 'Ponto de tomada', preco: 85 },
  { nome: 'Troca de disjuntor', preco: 120 },
  { nome: 'Luminária LED instalada', preco: 65 },
  { nome: 'Instalação de chuveiro', preco: 150 },
  { nome: 'Quadro de distribuição', preco: 480 },
];

type Etapa = 'montando' | 'enviado' | 'aprovado';

/** OrçaJá: monta o orçamento, gera o link e o cliente aprova. */
@Injectable({ providedIn: 'root' })
export class OrcamentoStore {
  private readonly api = inject(Api);

  readonly cliente = signal('Marcos (apto 302)');
  readonly itens = signal<ItemOrcamento[]>([
    { ...SERVICOS[0], qtd: 4 },
    { ...SERVICOS[1], qtd: 1 },
    { ...SERVICOS[2], qtd: 6 },
  ]);
  readonly etapa = signal<Etapa>('montando');
  readonly codigo = signal('0482');

  readonly total = computed(() => this.itens().reduce((s, i) => s + i.preco * i.qtd, 0));
  readonly visiveis = computed(() => this.itens().filter(i => i.qtd > 0));
  readonly faltando = computed(() => SERVICOS.filter(s => !this.itens().some(i => i.nome === s.nome)));

  mudar(nome: string, delta: number) {
    this.etapa.set('montando');
    this.itens.update(l => l.map(i => (i.nome === nome ? { ...i, qtd: Math.max(0, Math.min(99, i.qtd + delta)) } : i)));
  }

  adicionar(nome: string) {
    const s = SERVICOS.find(x => x.nome === nome);
    if (!s) return;
    this.etapa.set('montando');
    this.itens.update(l => [...l, { ...s, qtd: 1 }]);
  }

  /** Salva o orçamento e gera o código do link. */
  async enviar() {
    if (!this.total()) return;
    this.etapa.set('enviado');
    const r = await this.api.post<{ codigo: string }>('orcamentos', {
      acao: 'criar',
      cliente: this.cliente(),
      itens: this.visiveis().map(i => ({ nome: i.nome, qtd: i.qtd })),
    });
    this.codigo.set(r?.codigo ?? String(Math.floor(1000 + Math.random() * 9000)));
  }

  /** O cliente tocou em "Aprovar" no link. */
  async aprovar() {
    this.etapa.set('aprovado');
    await this.api.post('orcamentos', { acao: 'aprovar', codigo: this.codigo() });
  }
}
