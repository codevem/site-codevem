import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../../core/api';

export interface Mensagem { de: 'c' | 'b'; texto: string; }

/** Respostas de reserva, usadas só quando o back-end está desligado. */
const RESERVA: [RegExp, string][] = [
  [/marcar|agendar|limpeza|consulta|hor[aá]rio/i, 'Tenho sábado 9h ou 10h30 com a Dra. Paula. Qual fica melhor?'],
  [/quanto|pre[cç]o|valor|custa/i, 'A limpeza sai R$ 180 e dá pra parcelar em 3×. Posso reservar um horário?'],
  [/9h|10h30|s[aá]bado/i, 'Fechado! Sábado 9h com a Dra. Paula. Te mando um lembrete na sexta ✅'],
  [/conv[eê]nio|plano/i, 'Atendemos Odontoprev, Amil Dental e SulAmérica. Qual é o seu?'],
  [/endere[cç]o|onde|fica/i, 'Ficamos na Av. Rondon Pacheco, 1200, sala 304, em Uberlândia.'],
];

/** Clínica Sorriso: atendimento automático com IA (respostas e agendamento pelo chat). */
@Injectable({ providedIn: 'root' })
export class ConversaStore {
  private readonly api = inject(Api);

  readonly mensagens = signal<Mensagem[]>([
    { de: 'c', texto: 'Oi! Vocês atendem sábado?' },
    { de: 'b', texto: 'Oi! Atendemos sim, das 8h às 12h. Quer que eu veja um horário pra você? 😊' },
  ]);
  readonly digitando = signal(false);
  readonly agendados = signal(12);
  readonly conversas = computed(() => 41 + this.mensagens().length);
  readonly sugestoes = ['Quero marcar limpeza', 'Quanto custa?', 'Sábado 9h', 'Aceita convênio?'];

  async perguntar(texto: string) {
    const t = texto.trim().slice(0, 300);
    if (!t || this.digitando()) return;
    this.mensagens.update(m => [...m, { de: 'c' as const, texto: t }].slice(-8));
    this.digitando.set(true);

    const inicio = Date.now();
    const r = await this.api.post<{ resposta: string; agendou?: boolean }>('conversa', { texto: t });
    const resposta = r?.resposta ?? respostaLocal(t);
    // a resposta nunca aparece "instantânea demais": parece alguém digitando
    await new Promise(ok => setTimeout(ok, Math.max(0, 900 - (Date.now() - inicio))));

    this.digitando.set(false);
    this.mensagens.update(m => [...m, { de: 'b' as const, texto: resposta }].slice(-8));
    if (r?.agendou ?? resposta.startsWith('Fechado')) this.agendados.update(n => n + 1);
  }
}

function respostaLocal(t: string): string {
  return RESERVA.find(([re]) => re.test(t))?.[1] ?? 'Posso te ajudar a marcar uma consulta, ver preços ou convênios. O que você precisa?';
}
