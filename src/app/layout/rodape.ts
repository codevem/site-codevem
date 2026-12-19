import { Component } from '@angular/core';
import { Logo } from './logo';

@Component({
  selector: 'app-rodape',
  imports: [Logo],
  template: `
    <footer class="rodape">
      <div class="container-xl d-flex flex-wrap align-items-center gap-3">
        <app-logo [tamanho]="28" />
        <span>codevem · fábrica de software · Uberlândia, MG</span>
        <a class="ms-md-auto" href="mailto:contato.codevem@gmail.com">contato.codevem&#64;gmail.com</a>
      </div>
    </footer>
  `,
  styles: `
    .rodape { background: var(--marinho); color: var(--mudo-esc); padding: 32px 0; font-size: 14px; }
    a { color: #fff; }
    @media (max-width: 767px) { .rodape div { justify-content: center; text-align: center; } }
  `,
})
export class Rodape {}
