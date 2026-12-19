import { Component, input } from '@angular/core';
import { Story } from './stories.data';

/** Celular animado de um story. A animação roda só com CSS e repete sozinha. */
@Component({
  selector: 'app-story-cel',
  template: `
    <div class="cel-st" [class.grande]="grande()" aria-hidden="true">
      <b class="nome">{{ story().cliente }}</b>
      @for (l of story().linhas; track l[0]; let i = $index) {
        <div class="linha" [style.--i]="i"><span>{{ l[0] }}</span><em>{{ l[1] }}</em></div>
      }
      <div class="bt">{{ story().botao }}</div>
      <i class="dedo"></i>
      <div class="pronto">✓ {{ story().final }}</div>
    </div>
  `,
  styleUrl: './story-cel.scss',
})
export class StoryCel {
  readonly story = input.required<Story>();
  readonly grande = input(false);
}
