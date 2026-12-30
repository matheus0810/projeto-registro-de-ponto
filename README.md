# In N' Out: registro de ponto

Aplicação de registro de ponto em Next.js (TypeScript), com banco Postgres no [Neon](https://neon.com), pronta para a Vercel.

![Registrar ponto](docs/ponto.png)
![Relatório mensal](docs/mensal.png)

## O que faz

- **Registrar ponto**: quatro batimentos por dia (entrada, saída, entrada, saída), com horas trabalhadas e quanto falta para completar as 8 horas em tempo real. Também dá para simular um batimento em outra hora.
- **Relatório mensal**: batimentos e saldo de cada dia, com jornada de 8 horas em dias úteis. Dias antes da admissão ou depois do desligamento não são descontados, e o dia de hoje só conta depois do primeiro batimento.
- **Relatório gerencial**: funcionários ativos, faltas do dia e total de horas no mês, com filtro por empresa para o administrador.
- **Empresas** e **Usuários**: cadastro da estrutura empresa → chefe → funcionário. Quem tem data de desligamento não entra, e quem tem registros de ponto ou equipe não pode ser excluído.

| Perfil | Relatório mensal | Relatório gerencial | Empresas e usuários |
| --- | --- | --- | --- |
| Funcionário | O próprio | Não | Não |
| Chefe | O próprio e o da equipe | Da equipe | Não |
| Administrador | De todos | De todos | Sim |

Todas as datas e horas seguem o horário de São Paulo.

## Publicar na Vercel

Tudo é feito pelo navegador, sem instalar nada.

1. Na Vercel, importe este repositório e faça o deploy.
2. No projeto, abra **Storage**, crie um banco **Neon** e conecte. Isso preenche a variável `DATABASE_URL`.
3. Em **Settings → Environment Variables**, crie `ADMIN_EMAIL` e `ADMIN_PASSWORD` com o e-mail e a senha que você vai usar para entrar. `ADMIN_NAME` é opcional.
4. Em **Deployments**, abra o menu do último deploy e escolha **Redeploy**.

O deploy cria as tabelas e o administrador. O administrador só é criado enquanto o banco não tem usuários, então os próximos deploys não mexem nos dados. Depois do primeiro acesso, você pode apagar `ADMIN_PASSWORD`.

De preferência, use a mesma região para o banco e para as funções da Vercel (São Paulo é `gru1` na Vercel e `aws-sa-east-1` no Neon).

## Rodar localmente

Precisa de Node 22 ou mais novo. Copie `.env.example` para `.env.local`, preencha a `DATABASE_URL` e rode:

```bash
npm install
npm run db:setup
ADMIN_EMAIL="voce@empresa.com" ADMIN_PASSWORD="uma-senha-forte" npm run db:admin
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
