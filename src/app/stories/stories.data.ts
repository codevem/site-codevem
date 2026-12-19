import { Solucao } from '../vitrine/solucoes';

export interface Story {
  id: Solucao['id'];
  nome: string;
  cliente: string;
  dor: string;
  /** Linhas que entram uma a uma no celular. [texto, valor] */
  linhas: [string, string][];
  botao: string;
  final: string;
}

/** Roteiro de cada story: a dor, o app entrando em cena e o resultado. */
export const STORIES: Story[] = [
  { id: 'app', nome: 'App de pedidos', cliente: 'Marmita da Nega', dor: 'Pedido perdido no WhatsApp',
    linhas: [['Frango grelhado', 'R$ 22'], ['Feijoada P', 'R$ 26'], ['Marmita fit', 'R$ 24']], botao: 'Pedir · R$ 48', final: 'Pedido #216 no painel' },
  { id: 'sistema', nome: 'Sistema web', cliente: 'Casa Forte', dor: 'Estoque perdido na planilha',
    linhas: [['Cimento 50 kg', '40'], ['Tijolo baiano', 'repor'], ['Vergalhão 3/8"', '96']], botao: 'Repor tijolo', final: 'Estoque em dia' },
  { id: 'agenda', nome: 'Agendamento', cliente: 'Studio Bella', dor: 'Horário sumiu na conversa',
    linhas: [['09:00 · Bia', 'livre'], ['10:00 · Carol', 'livre'], ['14:00 · Duda', 'livre']], botao: 'Confirmar 10:00', final: 'Lembrete no WhatsApp' },
  { id: 'orcamento', nome: 'Orçamento', cliente: 'Elétrica Silva', dor: 'Orçamento que demora 3 dias',
    linhas: [['4× Tomada', 'R$ 340'], ['1× Disjuntor', 'R$ 120'], ['6× LED', 'R$ 390']], botao: 'Enviar link · R$ 850', final: 'Cliente aprovou' },
  { id: 'loja', nome: 'Loja online', cliente: 'Ateliê Caju', dor: '“Quanto custa?” no direct',
    linhas: [['Vestido linho', 'R$ 189'], ['Saia midi', 'R$ 149'], ['Cropped', 'R$ 79']], botao: 'Pagar no Pix · R$ 417', final: 'Pix recebido' },
  { id: 'automacao', nome: 'Automação com IA', cliente: 'Clínica Sorriso', dor: 'Cliente sem resposta às 2h',
    linhas: [['“Quero marcar limpeza”', '02:14'], ['Sábado 9h ou 10h30?', '02:14'], ['“9h!”', '02:15']], botao: 'Agendar sábado 9h', final: 'Agendado às 2h15' },
];
