import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { LojaStore, PRODUTOS } from './loja.store';

/** Loja online: a vitrine do direct vira loja com Pix. */
@Component({
  selector: 'app-caju',
  imports: [CurrencyPipe, MatButtonModule],
  templateUrl: './caju.html',
  styleUrl: './caju.scss',
})
export class Caju {
  protected readonly loja = inject(LojaStore);
  protected readonly produtos = PRODUTOS;
}
