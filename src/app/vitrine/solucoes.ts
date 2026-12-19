/** As 6 soluções da vitrine. O id também é o endereço (#app, #sistema...). */
export interface Solucao {
  id: 'app' | 'sistema' | 'agenda' | 'orcamento' | 'loja' | 'automacao';
  nome: string;
  paraQuando: string;
  cliente: string;
  url: string;
  antes: string;
  dores: string[];
  depois: string;
}

export const SOLUCOES: Solucao[] = [
  {
    id: 'app', nome: 'App de pedidos', paraQuando: 'Para quando o pedido se perde no WhatsApp',
    cliente: 'Marmita da Nega', url: 'marmitadanega.codevem.app/painel',
    antes: 'Pedido chega picado no WhatsApp, alguém anota errado e o app de delivery fica com a margem.',
    dores: ['“Moça, cadê minha marmita?”', 'Pedido anotado no papel', '27% de taxa no app de entrega'],
    depois: 'O cliente pede no celular e o pedido cai no painel da cozinha na hora.',
  },
  {
    id: 'sistema', nome: 'Sistema web', paraQuando: 'Para quando tudo vive numa planilha',
    cliente: 'Casa Forte', url: 'casaforte.codevem.app/estoque',
    antes: 'Estoque na planilha, venda anotada à mão e o lucro do mês é um chute.',
    dores: ['Planilha_FINAL_v3.xlsx', 'Cimento acabou sem ninguém ver', 'Fechamento do mês no chute'],
    depois: 'O estoque avisa sozinho quando acaba e as vendas aparecem em gráfico.',
  },
  {
    id: 'agenda', nome: 'Agendamento', paraQuando: 'Para quando o horário some na conversa',
    cliente: 'Agendaí', url: 'agendai.codevem.app/hoje',
    antes: 'Horário marcado no caderno, cliente que esquece e duas pessoas no mesmo horário.',
    dores: ['Caderno de agenda rasurado', 'Duas clientes às 14h', 'Falta sem aviso'],
    depois: 'O cliente escolhe um horário livre e recebe a confirmação no WhatsApp.',
  },
  {
    id: 'orcamento', nome: 'Orçamento', paraQuando: 'Para quando o orçamento demora dias',
    cliente: 'OrçaJá', url: 'orcaja.codevem.app/novo',
    antes: 'Orçamento no bloquinho, conta na calculadora e o cliente fecha com quem respondeu primeiro.',
    dores: ['Bloquinho e calculadora', '3 dias para responder', 'Cliente fechou com outro'],
    depois: 'O orçamento sai em 1 minuto e o cliente aprova por um link.',
  },
  {
    id: 'loja', nome: 'Loja online', paraQuando: 'Para quando o direct não dá conta',
    cliente: 'Ateliê Caju', url: 'ateliecaju.codevem.app/loja',
    antes: 'Cada venda começa com “quanto custa?” no direct, a resposta demora e o cliente desiste.',
    dores: ['“Quanto custa?” x 40', 'Foto sem preço', 'Pix conferido no olho'],
    depois: 'A cliente escolhe, paga no Pix e o pedido chega pronto.',
  },
  {
    id: 'automacao', nome: 'Automação com IA', paraQuando: 'Para quando ninguém responde à noite',
    cliente: 'Clínica Sorriso', url: 'clinicasorriso.codevem.app/atendimento',
    antes: 'Mensagem sem resposta à noite, recepção lotada e paciente que marca com o concorrente.',
    dores: ['Mensagem das 23h sem resposta', 'Recepção no telefone o dia todo', 'Paciente foi para o concorrente'],
    depois: 'A IA responde em segundos, tira dúvidas e marca a consulta, até de madrugada.',
  },
];
