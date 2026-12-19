import { Component, DestroyRef, HostListener, computed, inject, signal } from '@angular/core';
import { Metricas } from '../core/metricas';
import { STORIES, Story } from './stories.data';
import { StoryCel } from './story-cel';

const DURACAO = 8000;

/** Faixa "Veja em movimento": um story por solução. Tocar abre em tela cheia. */
@Component({
  selector: 'app-stories',
  imports: [StoryCel],
  templateUrl: './stories.html',
  styleUrl: './stories.scss',
})
export class Stories {
  private readonly metricas = inject(Metricas);
  protected readonly stories = STORIES;
  /** Índice do story aberto, ou null. */
  protected readonly aberto = signal<number | null>(null);
  protected readonly atual = computed<Story | null>(() => (this.aberto() === null ? null : STORIES[this.aberto()!]));
  protected readonly duracao = DURACAO;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  abrir(i: number) {
    this.aberto.set(i);
    this.metricas.registrar('story', STORIES[i].id);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.passar(1), DURACAO);
  }

  passar(delta: number) {
    const i = (this.aberto() ?? 0) + delta;
    if (i < 0 || i >= STORIES.length) return this.fechar();
    this.abrir(i);
  }

  fechar() {
    clearTimeout(this.timer);
    this.aberto.set(null);
  }

  /** Leva para a vitrine já com a solução escolhida. */
  testar(s: Story) {
    this.fechar();
    location.hash = s.id;
    document.getElementById('solucoes')?.scrollIntoView({ behavior: 'smooth' });
  }

  @HostListener('document:keydown', ['$event'])
  tecla(e: KeyboardEvent) {
    if (this.aberto() === null) return;
    if (e.key === 'Escape') this.fechar();
    if (e.key === 'ArrowRight') this.passar(1);
    if (e.key === 'ArrowLeft') this.passar(-1);
  }
}
