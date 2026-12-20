# Como publicar

Passo a passo para pôr o site no ar com o back-end ligado. Cada um faz com a **própria conta**, com verificação em duas etapas ligada.

## 1. Supabase (banco)
1. Criar um projeto em supabase.com (região São Paulo).
2. Em **SQL Editor**, colar e rodar `supabase/migrations/001_tabelas_e_rls.sql`.
3. Copiar a **Project URL** (botão **Connect** no topo) e, em **Project Settings > API Keys > Secret keys**, a chave **secret** (`sb_secret_...`). A chave antiga service_role também funciona, mas será desligada em 2027.
4. Em **Project Settings > Team**, convidar o outro dono como **Owner**.

## 2. Resend (e-mail do contato)
1. Criar conta em resend.com e gerar uma **API Key** (permissão "Sending access").
2. Até ter domínio próprio, o remetente é `onboarding@resend.dev` e o e-mail só chega no endereço da conta da Resend.

## 3. Vercel (hospedagem)
1. **Add New > Project** e importar `codevem/site-codevem`. O `vercel.json` já define build e pasta.
2. Em **Settings > Environment Variables**, cadastrar (Production e Preview):

| Variável | Onde pegar |
|---|---|
| `SUPABASE_URL` | Supabase, passo 1.3 |
| `SUPABASE_SERVICE_KEY` | Supabase, passo 1.3 (secret key) |
| `RESEND_API_KEY` | Resend, passo 2.1 |
| `CONTATO_EMAIL` | e-mail que recebe os contatos |
| `RESEND_FROM` | `codevem <onboarding@resend.dev>` |
| `CRON_SECRET` | uma frase longa e aleatória |

3. **Deploy**. O cron `/api/limpar` roda todo dia às 3h (horário de Brasília).

## 4. Conferir
- Abrir o site, fazer um pedido na Marmita: o selo **ao vivo** aparece no painel.
- Mandar o formulário de contato: chega o e-mail.
- Sem as variáveis, o site continua funcionando com dados locais (nada quebra).

## Domínio
O `index.html`, o `robots.txt` e o `sitemap.xml` apontam para `https://codevem.vercel.app`. Se o endereço final for outro, troque nos três arquivos.
