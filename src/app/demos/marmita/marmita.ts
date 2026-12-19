import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MarmitaStore, STATUS } from './marmita.store';

/** App de pedidos: o cliente pede no celular (direita) e o pedido cai no painel (esquerda). */
@Component({
  selector: 'app-marmita',
  imports: [CurrencyPipe, MatButtonModule],
  templateUrl: './marmita.html',
  styles: `
    .num { font: 600 14px Outfit; color: var(--mudo); width: 40px; }
    .hora { color: var(--mudo); font-size: 13px; }
    .pedir { margin-top: auto; }
  `,
})
export class Marmita {
  protected readonly loja = inject(MarmitaStore);
  protected readonly status = STATUS;
}
