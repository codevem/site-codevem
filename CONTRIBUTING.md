# Como a gente trabalha

1. **Uma tarefa, um commit claro.** Mensagem no formato `tipo: o que mudou`
   (`feat`, `fix`, `chore`, `docs`, `style`, `refactor`). Exemplo: `feat: tela de pedidos da Marmita`.
2. **Revezamento.** Em cada protótipo um faz a tela e o outro a API e o banco. No próximo, inverte.
3. **Revisão cruzada.** Antes de fechar uma rodada, um olha o código do outro e aponta o que corrigir.
4. **`main` sempre publicável.** Rode `npm run build` antes de subir. Se quebrar, conserta primeiro.
5. **Nada de segredo no código.** Chaves só nas variáveis de ambiente da Vercel. Veja [docs/SEGURANCA.md](docs/SEGURANCA.md).
6. **E-mail do commit = e-mail da conta do GitHub**, para o commit contar no perfil de quem fez.

## Padrões de código

- Componentes standalone, `signal()` para estado e `@if` / `@for` nos templates.
- Cores e fontes só pelas variáveis de `src/styles.scss` (`--azul`, `--lima`, `--marinho`, `--nevoa`).
- Textos da tela em português, com frases curtas.
- Toda chamada à API tem plano B: se o back-end não responder, a tela usa os dados de exemplo.
