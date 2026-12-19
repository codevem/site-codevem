import { Component, OnInit, inject } from '@angular/core';
import { EstoqueStore } from './estoque.store';

/** Sistema web: a planilha de estoque da Casa Forte virou tela com alerta de falta. */
@Component({
  selector: 'app-casa-forte',
  templateUrl: './casa-forte.html',
  styleUrl: './casa-forte.scss',
})
export class CasaForte implements OnInit {
  protected readonly estoque = inject(EstoqueStore);
  protected readonly maiorVenda = Math.max(...this.estoque.vendas);

  ngOnInit() {
    void this.estoque.carregar();
  }
}
