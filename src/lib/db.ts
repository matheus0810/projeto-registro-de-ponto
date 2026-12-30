import 'server-only'
import { attachDatabasePool } from '@vercel/functions'
import { Pool, types, type PoolClient, type QueryResultRow } from 'pg'

// DATE como texto aaaa-mm-dd: virar Date do JS deslocaria o dia conforme o fuso
types.setTypeParser(types.builtins.DATE, (value) => value)

const globalForPool = globalThis as unknown as { pool?: Pool }

function getPool(): Pool {
  if (globalForPool.pool) return globalForPool.pool
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não está definida.')
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  // O Neon derruba conexões ociosas ao suspender; sem este listener o processo cairia
  pool.on('error', (error) => console.error('Conexão ociosa encerrada:', error.message))
  attachDatabasePool(pool)
  return (globalForPool.pool = pool)
}

export async function query<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  return (await getPool().query<T>(sql, params)).rows
}

export async function transaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect()
  let failure: Error | undefined
  try {
    await client.query('BEGIN')
    const result = await run(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK').catch((rollbackError) => (failure = rollbackError))
    throw error
  } finally {
    client.release(failure)
  }
}

export const isDbError = (error: unknown, code: string) =>
  error instanceof Error && 'code' in error && error.code === code

export const UNIQUE_VIOLATION = '23505'
export const FOREIGN_KEY_VIOLATION = '23503'
