import { Component } from '@angular/core';
import { Topo } from './layout/topo';
import { Rodape } from './layout/rodape';
import { Vitrine } from './vitrine/vitrine';
import { Contato } from './contato/contato';

@Component({
  selector: 'app-root',
  imports: [Topo, Rodape, Vitrine, Contato],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
