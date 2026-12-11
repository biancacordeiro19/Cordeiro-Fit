# Cordeiro Fit 🏋️

App de academia com login pra cada pessoa: fichas de treino com exercícios e cargas, check-in diário com sequência de dias, calendário do mês e lembrete de suplementos. Dados salvos na nuvem (Supabase), site publicado no Netlify — mesmo esquema do Bolso Feliz e do Mãe de Planta.

## Para colocar no ar

1. **Banco de dados:** no Supabase (mesmo projeto dos outros sites), abra **SQL Editor**, cole todo o conteúdo de `schema.sql` e clique em **Run**. Se aparecer o aviso "Potential issue detected", escolha **Run query**.
2. **Chaves:** cole a URL do projeto e a chave publishable/anon no `config.js` (as mesmas do Bolso Feliz). Nunca coloque a chave `service_role`.
3. **Publicar:** faça um zip com `index.html`, `styles.css`, `app.js` e `config.js` e envie como novo site no Netlify (Add new site → Deploy manually). Depois renomeie o endereço, ex.: `ritmo-forte.netlify.app`.
4. **Testar:** abra o link, crie uma conta de teste e confira se entra no app e se a aba "Criar conta" responde ao clique.

## Arquivos

- `index.html` — login/cadastro + app (Hoje, Treinos, Suplementos)
- `styles.css` — visual escuro com verde-limão, mobile-first
- `app.js` — lógica do app (Supabase Auth + dados). Atenção: usa `const db`, nunca `const supabase` (conflita com o CDN e quebra o JS)
- `config.js` — URL e chave do Supabase
- `schema.sql` — tabelas `workouts`, `exercises`, `checkins` e `supplement_logs` com RLS (cada pessoa só vê os próprios dados)
