import { Component } from '@angular/core';
import { Topo } from './layout/topo';
import { Rodape } from './layout/rodape';
import { Moldura } from './palco/moldura';
import { Marmita } from './demos/marmita/marmita';
import { CasaForte } from './demos/casa-forte/casa-forte';

@Component({
  selector: 'app-root',
  imports: [Topo, Rodape, Moldura, Marmita, CasaForte],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
