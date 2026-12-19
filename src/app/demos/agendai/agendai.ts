import { Component, OnInit, inject } from '@angular/core';
import { AgendaStore, HORAS, PROFISSIONAIS } from './agenda.store';

/** Agendamento: o cliente escolhe um horário livre e a confirmação chega no WhatsApp. */
@Component({
  selector: 'app-agendai',
  templateUrl: './agendai.html',
  styleUrl: './agendai.scss',
})
export class Agendai implements OnInit {
  protected readonly agenda = inject(AgendaStore);
  protected readonly profissionais = PROFISSIONAIS;
  protected readonly horas = HORAS;

  ngOnInit() {
    void this.agenda.carregar();
  }
}
