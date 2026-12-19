import { Component, input } from '@angular/core';

/** Logo da codevem: duas setas para baixo (azul e lima). */
@Component({
  selector: 'app-logo',
  template: `<svg viewBox="0 0 64 64" [attr.width]="tamanho()" [attr.height]="tamanho()" aria-hidden="true">
    <rect width="64" height="64" rx="14" [attr.fill]="claro() ? '#fff' : '#2F5BFF'" />
    <g transform="translate(12,12) scale(.625)">
      <path d="M15 14 L32 29 L49 14" fill="none" [attr.stroke]="claro() ? '#2F5BFF' : '#fff'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M15 31 L32 46 L49 31" fill="none" [attr.stroke]="claro() ? '#8FB800' : '#C6F24E'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </svg>`,
  styles: ':host { display: inline-flex; }',
})
export class Logo {
  readonly tamanho = input(34);
  readonly claro = input(false);
}
