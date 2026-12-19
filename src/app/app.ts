import { Component } from '@angular/core';
import { Topo } from './layout/topo';
import { Rodape } from './layout/rodape';
import { Vitrine } from './vitrine/vitrine';
import { Contato } from './contato/contato';
import { Stories } from './stories/stories';

@Component({
  selector: 'app-root',
  imports: [Topo, Rodape, Vitrine, Stories, Contato],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
