import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { OrcamentoStore } from './orcamento.store';

/** Orçamento: o eletricista monta em 1 minuto e o cliente aprova pelo link. */
@Component({
  selector: 'app-orcaja',
  imports: [CurrencyPipe, FormsModule, MatButtonModule],
  templateUrl: './orcaja.html',
  styleUrl: './orcaja.scss',
})
export class Orcaja {
  protected readonly orc = inject(OrcamentoStore);
}
