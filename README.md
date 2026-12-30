# In N' Out: registro de ponto

Aplicação de registro de ponto em Next.js (TypeScript), com banco Postgres no [Neon](https://neon.com), pronta para a Vercel.

![Registrar ponto](docs/ponto.png)
![Relatório mensal](docs/mensal.png)

## O que faz

- **Registrar ponto**: quatro batimentos por dia (entrada, saída, entrada, saída), com horas trabalhadas e hora de saída prevista em tempo real. Também dá para simular um batimento em outra hora.
- **Relatório mensal**: batimentos e saldo de cada dia, com jornada de 8 horas em dias úteis. Administradores consultam qualquer usuário.
- **Relatório gerencial** (administradores): funcionários ativos, faltas do dia e total de horas no mês.
- **Usuários** (administradores): cadastro, edição e exclusão. Quem tem data de desligamento não entra, e quem tem registros de ponto não pode ser excluído.

Todas as datas e horas seguem o horário de São Paulo.

## Publicar na Vercel

1. Na Vercel, importe este repositório.
2. No projeto, abra **Storage**, crie um banco **Neon** e conecte. Isso preenche a variável `DATABASE_URL`. De preferência, use a mesma região para o banco e para as funções da Vercel (São Paulo é `gru1` na Vercel e `aws-sa-east-1` no Neon).
3. Em **Settings → Environment Variables**, crie `SESSION_SECRET` com o resultado de `openssl rand -base64 32`.
4. No seu computador, copie `.env.example` para `.env.local`, preencha com a `DATABASE_URL` do Neon e crie as tabelas e o primeiro administrador:

   ```bash
   npm install
   npm run db:setup
   ADMIN_NAME="Seu Nome" ADMIN_EMAIL="voce@empresa.com" ADMIN_PASSWORD="uma-senha-forte" npm run db:admin
   ```

5. Faça um novo deploy para a aplicação ler as variáveis.

## Rodar localmente

Precisa de Node 22 ou mais novo. Preencha o `.env.local` como acima e rode:

```bash
npm install
npm run db:setup
npm run dev
```

| Comando | Para que serve |
| --- | --- |
| `npm run db:setup` | Cria as tabelas (pode rodar de novo sem perder dados) |
| `npm run db:admin` | Cria um administrador ou redefine a senha dele |
| `npm run db:seed` | Preenche um banco vazio com dados de demonstração. A senha de todos é `a`: não use em produção |
| `npm test` | Testa as regras de horas, saldo e validação |
| `npm run typecheck` | Verifica os tipos |

## Onde fica cada coisa

- `src/lib/ponto.ts`: regras de batimento, horas e saldo
- `src/lib/usuario.ts`: validação de usuário
- `src/lib/session.ts`: login e permissões
- `src/app`: telas e ações
- `db/schema.sql`: tabelas
