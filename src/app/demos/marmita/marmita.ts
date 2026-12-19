import { Component, OnDestroy, OnInit, inject } from '@angular/core';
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
    .ao-vivo { font-size: 12px; font-weight: 600; color: #1c7a4b; background: #e3f6ec; padding: 5px 10px; border-radius: 999px; }
  `,
})
export class Marmita implements OnInit, OnDestroy {
  protected readonly loja = inject(MarmitaStore);
  protected readonly status = STATUS;

  ngOnInit() {
    this.loja.ligar();
  }

  ngOnDestroy() {
    this.loja.desligar();
  }
}
