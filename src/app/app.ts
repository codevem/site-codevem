import { Component } from '@angular/core';
import { Topo } from './layout/topo';
import { Rodape } from './layout/rodape';
import { Moldura } from './palco/moldura';
import { Marmita } from './demos/marmita/marmita';

@Component({
  selector: 'app-root',
  imports: [Topo, Rodape, Moldura, Marmita],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
