import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { ConversaStore } from './conversa.store';

/** Automação com IA: o paciente pergunta no WhatsApp e a IA responde e agenda. */
@Component({
  selector: 'app-sorriso',
  templateUrl: './sorriso.html',
  styleUrl: './sorriso.scss',
})
export class Sorriso {
  protected readonly chat = inject(ConversaStore);
  protected readonly rascunho = signal('');
  private readonly rolagem = viewChild<ElementRef<HTMLElement>>('rolagem');

  constructor() {
    // desce o chat sempre que chega mensagem nova
    effect(() => {
      this.chat.mensagens();
      this.chat.digitando();
      const el = this.rolagem()?.nativeElement;
      if (el) queueMicrotask(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
    });
  }

  enviar() {
    void this.chat.perguntar(this.rascunho());
    this.rascunho.set('');
  }
}
