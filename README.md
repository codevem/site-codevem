# site-codevem

Site da **codevem**, fábrica de software de Uberlândia (MG).
A vitrine mostra a dor de cada negócio e um protótipo funcionando que resolve essa dor.

Feito a quatro mãos por **[@Juauvitorsm](https://github.com/Juauvitorsm)** e **[@Yanzin04](https://github.com/Yanzin04)**, donos iguais do projeto.

## O que tem aqui

| Parte | Ferramenta | Por quê |
| --- | --- | --- |
| Tela | Angular 22 + Angular Material | componentes prontos, acessíveis e com tema da marca |
| Grade e espaçamento | Bootstrap (só grid e utilitários) | layout responsivo sem brigar com o Material |
| Estilo | SCSS | variáveis da marca num lugar só |
| Máscaras | ngx-mask | telefone, CEP e dinheiro digitados do jeito certo |
| API | Vercel Functions (`/api`) | back-end no mesmo deploy, sem servidor para cuidar |
| Banco | Supabase (Postgres + RLS) | plano grátis, regras de acesso no próprio banco |
| E-mail | Resend | aviso de contato novo por e-mail |
| Hospedagem | Vercel | cada commit na `main` publica sozinho |

## Os 6 protótipos

| Protótipo | Dor que resolve | Tela | API e banco |
| --- | --- | --- | --- |
| Marmita | pedido perdido no WhatsApp | João | Yan |
| Casa Forte | estoque na planilha | Yan | João |
| Agendaí | agenda no caderno e horário duplicado | João | Yan |
| OrçaJá | orçamento no papel | Yan | João |
| Ateliê Caju | loja sem site | João | Yan |
| Clínica Sorriso | atendimento que demora a responder | Yan | João |

Quem faz a tela de um protótipo faz a API do próximo. Assim os dois passam por tudo.

## Rodar no computador

```bash
npm install
npm start          # abre em http://localhost:4200
```

Sem as chaves do Supabase o site funciona com dados de exemplo guardados no navegador.
Para ligar o back-end, copie `.env.example` para `.env.local`, preencha e rode `npx vercel dev`.

## Estrutura

```
api/                 funções da Vercel (back-end)
src/app/layout/      topo, rodapé e logo
src/app/palco/       vitrine "antes → resolvido" e os 6 protótipos
src/app/stories/     faixa de stories animados
src/app/contato/     formulário de contato
supabase/migrations/ tabelas e regras de acesso (RLS)
```

Regras de trabalho em [CONTRIBUTING.md](CONTRIBUTING.md) e cuidados de segurança em [SEGURANCA.md](SEGURANCA.md). Para pôr no ar com banco e e-mail, siga [docs/PUBLICAR.md](docs/PUBLICAR.md).
