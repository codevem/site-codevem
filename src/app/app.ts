import { Component } from '@angular/core';
import { Topo } from './layout/topo';
import { Rodape } from './layout/rodape';

@Component({
  selector: 'app-root',
  imports: [Topo, Rodape],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
