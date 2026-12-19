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
