import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export const PROFISSIONAIS = ['Bia', 'Carol', 'Duda'];
export const HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

interface Ocupado { profissional: string; hora: string; cliente: string; }
interface RespostaApi { dia: string; ocupados: Ocupado[]; meu: { profissional: string; hora: string } | null; erro?: string; }

const chave = (p: string, h: string) => `${p} ${h}`;

/** Agendaí · Studio Bella: grade do sábado com horários livres e ocupados. */
@Injectable({ providedIn: 'root' })
export class AgendaStore {
  private readonly api = inject(Api);

  readonly dia = signal(proximoSabado());
  readonly ocupados = signal<Record<string, string>>({
    [chave('Bia', '09:00')]: 'Lara', [chave('Bia', '14:00')]: 'Paula', [chave('Bia', '16:00')]: 'Sofia',
    [chave('Carol', '10:00')]: 'Jéssica', [chave('Carol', '11:00')]: 'Nina',
    [chave('Duda', '09:00')]: 'Rita', [chave('Duda', '15:00')]: 'Ana',
  });
  readonly meu = signal<{ profissional: string; hora: string } | null>(null);
  readonly aviso = signal('');

  readonly livres = computed(() => PROFISSIONAIS.length * HORAS.length - Object.keys(this.ocupados()).length - (this.meu() ? 1 : 0));
  readonly diaTexto = computed(() => {
    const t = new Date(this.dia() + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return t.charAt(0).toUpperCase() + t.slice(1);
  });

  ocupadoPor(p: string, h: string): string | undefined {
    return this.ocupados()[chave(p, h)];
  }

  ehMeu(p: string, h: string): boolean {
    const m = this.meu();
    return !!m && m.profissional === p && m.hora === h;
  }

  async carregar() {
    this.aplicar(await this.api.get<RespostaApi>('agenda'));
  }

  async marcar(profissional: string, hora: string) {
    if (this.ocupadoPor(profissional, hora)) return;
    if (this.ehMeu(profissional, hora)) return this.cancelar();
    this.aviso.set('');
    this.meu.set({ profissional, hora });
    this.aplicar(await this.api.post<RespostaApi>('agenda', { acao: 'marcar', profissional, hora }));
  }

  async cancelar() {
    this.meu.set(null);
    this.aplicar(await this.api.post<RespostaApi>('agenda', { acao: 'cancelar' }));
  }

  private aplicar(r: RespostaApi | null) {
    if (!r) return;
    if (r.erro) this.aviso.set('Esse horário acabou de ser ocupado. Escolha outro.');
    this.dia.set(r.dia);
    this.ocupados.set(Object.fromEntries(r.ocupados.map(o => [chave(o.profissional, o.hora), o.cliente])));
    this.meu.set(r.meu);
  }
}

function proximoSabado(): string {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
