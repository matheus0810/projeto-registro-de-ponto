// Uso: npm run db:setup | db:admin | db:seed
import { readFile } from 'node:fs/promises'
import bcrypt from 'bcryptjs'
import pg from 'pg'

const DAILY_TIME = 8 * 3600
const command = process.argv[2]

if (!process.env.DATABASE_URL) {
  if (command === 'deploy') {
    // O primeiro deploy pode acontecer antes de o banco ser conectado
    console.warn('AVISO: DATABASE_URL não definida. Conecte o Neon em Storage e refaça o deploy.')
    process.exit(0)
  }
  console.error('Defina DATABASE_URL no arquivo .env.local.')
  process.exit(1)
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })

async function setup() {
  await client.query('BEGIN')
  // Dois deploys simultâneos não podem criar as tabelas ao mesmo tempo
  await client.query('SELECT pg_advisory_xact_lock(20260101)')
  await client.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  await client.query('COMMIT')
  console.log('Tabelas prontas.')
}

/** Cria o primeiro administrador (ou redefine a senha dele, se o e-mail já existir). */
async function admin() {
  const { ADMIN_NAME = 'Administrador', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Informe ADMIN_EMAIL e ADMIN_PASSWORD (e, se quiser, ADMIN_NAME).')
  }
  await client.query(
    `INSERT INTO users (name, email, password, start_date, is_admin)
     VALUES ($1, lower($2), $3, (now() AT TIME ZONE 'America/Sao_Paulo')::date, true)
     ON CONFLICT (lower(email)) DO UPDATE
       SET password = EXCLUDED.password, is_admin = true, end_date = NULL`,
    [ADMIN_NAME, ADMIN_EMAIL.trim(), await bcrypt.hash(ADMIN_PASSWORD, 10)],
  )
  console.log(`Administrador ${ADMIN_EMAIL} pronto.`)
}

/** Roda em todo deploy da Vercel: cria as tabelas e, só em banco sem usuários, o administrador. */
async function deploy() {
  await setup()
  const { rows } = await client.query('SELECT EXISTS (SELECT 1 FROM users) AS has_users')
  if (rows[0].has_users) return
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) await admin()
  else console.warn('AVISO: nenhum usuário no banco. Defina ADMIN_EMAIL e ADMIN_PASSWORD e refaça o deploy.')
}

const TEMPLATES = {
  regular: ['08:00:00', '12:00:00', '13:00:00', '17:00:00', DAILY_TIME],
  extra: ['08:00:00', '12:00:00', '13:00:00', '18:00:00', DAILY_TIME + 3600],
  lazy: ['08:30:00', '12:00:00', '13:00:00', '17:00:00', DAILY_TIME - 1800],
}

function pickTemplate(regularRate, extraRate) {
  const value = Math.floor(Math.random() * 101)
  if (value <= regularRate) return TEMPLATES.regular
  if (value <= regularRate + extraRate) return TEMPLATES.extra
  return TEMPLATES.lazy
}

async function populate(userId, monthOffset, regularRate, extraRate) {
  const today = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })}T00:00:00Z`)
  const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + monthOffset, 1))
  for (; day < today; day.setUTCDate(day.getUTCDate() + 1)) {
    if (day.getUTCDay() === 0 || day.getUTCDay() === 6) continue
    await client.query(
      `INSERT INTO working_hours (user_id, work_date, time1, time2, time3, time4, worked_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, day.toISOString().slice(0, 10), ...pickTemplate(regularRate, extraRate)],
    )
  }
}

/** Dados de demonstração. Só roda em banco vazio, para nunca apagar dados reais. */
async function seed() {
  const { rows } = await client.query('SELECT count(*)::int AS total FROM users')
  if (rows[0].total > 0) throw new Error('O banco já tem usuários; o seed só roda em banco vazio.')

  const password = await bcrypt.hash('a', 10)
  const users = [
    ['Admin', 'admin@cod3r.com.br', null, 'admin'],
    ['Chaves', 'chaves@cod3r.com.br', null, 'chefe'],
    ['Seu Barriga', 'barriga@cod3r.com.br', null, 'funcionario'],
    ['Seu Madruga', 'madruga@cod3r.com.br', null, 'funcionario'],
    ['Quico', 'quico@cod3r.com.br', '2019-01-01', 'funcionario'],
  ]
  const ids = []
  await client.query('BEGIN')
  const company = await client.query("INSERT INTO companies (name) VALUES ('Vila do Chaves') RETURNING id")
  for (const [name, email, endDate, role] of users) {
    const result = await client.query(
      `INSERT INTO users (name, email, password, start_date, end_date, is_admin, is_manager, company_id, manager_id)
       VALUES ($1, $2, $3, '2000-01-01', $4, $5, $6, $7, $8) RETURNING id`,
      [
        name, email, password, endDate, role === 'admin', role === 'chefe',
        role === 'admin' ? null : company.rows[0].id,
        role === 'funcionario' ? ids[1] : null, // equipe do Chaves
      ],
    )
    ids.push(result.rows[0].id)
  }
  await populate(ids[0], 0, 70, 20)
  await populate(ids[2], -1, 20, 75)
  await populate(ids[3], -1, 20, 10)
  await client.query('COMMIT')
  console.log('Dados de demonstração criados. Entre com admin@cod3r.com.br e senha "a".')
}

const commands = { deploy, setup, admin, seed }
if (!commands[command]) {
  console.error('Comando inválido. Use: setup, admin ou seed.')
  process.exit(1)
}

try {
  await client.connect()
  await commands[command]()
} catch (error) {
  console.error(`Erro: ${error.message || error.code}`)
  process.exitCode = 1
} finally {
  await client.end()
}
