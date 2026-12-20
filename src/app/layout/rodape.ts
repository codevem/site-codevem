import { Component } from '@angular/core';
import { Logo } from './logo';
import { WHATSAPP_TEXTO, linkWhatsapp } from '../core/whatsapp';

@Component({
  selector: 'app-rodape',
  imports: [Logo],
  template: `
    <footer class="rodape">
      <div class="container-xl d-flex flex-wrap align-items-center gap-3">
        <app-logo [tamanho]="28" />
        <span>codevem · fábrica de software · Uberlândia, MG</span>
        <span class="ms-md-auto d-flex flex-wrap gap-3 justify-content-center">
          <a [href]="zap" target="_blank" rel="noopener">WhatsApp {{ zapTexto }}</a>
          <a href="mailto:contato.codevem@gmail.com">contato.codevem&#64;gmail.com</a>
        </span>
      </div>
    </footer>
  `,
  styles: `
    .rodape { background: var(--marinho); color: var(--mudo-esc); padding: 32px 0; font-size: 14px; }
    a { color: #fff; }
    @media (max-width: 767px) { .rodape div { justify-content: center; text-align: center; } }
  `,
})
export class Rodape {
  protected readonly zap = linkWhatsapp();
  protected readonly zapTexto = WHATSAPP_TEXTO;
}
