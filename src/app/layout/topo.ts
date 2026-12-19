import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Logo } from './logo';

@Component({
  selector: 'app-topo',
  imports: [MatButtonModule, MatToolbarModule, Logo],
  template: `
    <mat-toolbar class="topo">
      <div class="container-xl d-flex align-items-center gap-3">
        <a class="marca" href="#"><app-logo [claro]="true" /> codevem</a>
        <nav class="d-none d-md-flex gap-1 ms-4" aria-label="Seções">
          <a mat-button href="#solucoes">Soluções</a>
          <a mat-button href="#videos">Vídeos</a>
          <a mat-button href="#contato">Contato</a>
        </nav>
        <a mat-flat-button class="ms-auto bt-lima" href="#contato">Pedir orçamento</a>
      </div>
    </mat-toolbar>
  `,
  styles: `
    .topo { position: sticky; top: 0; z-index: 20; height: 72px; padding: 0; background: var(--azul); color: #fff; }
    .marca { display: flex; align-items: center; gap: 10px; font: 700 22px Outfit; letter-spacing: -0.02em; color: #fff; text-decoration: none; }
    nav a { --mat-button-text-label-text-color: #fff; color: #fff; }
  `,
})
export class Topo {}
