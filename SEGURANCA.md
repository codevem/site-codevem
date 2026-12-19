# Segurança

## Contas
- Os dois donos usam **verificação em duas etapas** no GitHub, na Vercel, no Supabase e no Resend.
- Ninguém compartilha senha. Cada um entra com a própria conta.

## Segredos
- `SUPABASE_SERVICE_KEY` e `RESEND_API_KEY` ficam **só** nas variáveis de ambiente da Vercel.
- O navegador nunca recebe a chave do Supabase: a tela fala com `/api`, e a função fala com o banco.
- `.env.local` está no `.gitignore`. O repositório só tem `.env.example`, sem valores.
- Se uma chave vazar num commit, **troque a chave na hora** (apagar o commit não basta).

## Banco
- Todas as tabelas com **RLS ligado e sem política para `anon`**: só as funções da API, com a chave de serviço, leem e escrevem.
- Cada visitante recebe um id aleatório (`x-visitante`), e a API só devolve os dados daquele id.
- Uma tarefa diária (`/api/limpar`) apaga dados de demonstração com mais de 24 horas.

## API
- Toda entrada é validada (tamanho, tipo e campos esperados) antes de ir para o banco.
- Limite simples de envios por visitante no formulário de contato.
- Erros respondem com mensagem genérica; o detalhe fica só no log da Vercel.
- Toda escrita (`POST`) confere o cabeçalho `Origin`: chamada de outro site recebe 403.
- Preço e total são sempre recalculados no servidor (o navegador manda só nome e quantidade).
- Limites por visitante: contato 3 por WhatsApp em 24 h, conversa 60 mensagens em 24 h.

## Navegador
- Cabeçalhos em `vercel.json`: `Content-Security-Policy` (só scripts do próprio site), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`.
- O build não usa script inline (o `inlineCritical` está desligado), para a CSP não precisar de `unsafe-inline` em scripts.
- Textos vindos de visitantes nunca viram HTML: o Angular escapa tudo, e o e-mail do contato escapa `< > & " '`.

## Revisão (rodada 6)
- [x] Nenhuma chave no repositório (`git grep -i "key\|secret"` só acha nomes de variáveis).
- [x] RLS ligado em todas as tabelas.
- [x] Funções recusam origem de fora.
- [x] CSP testada com o site rodando: nenhum erro no console.
