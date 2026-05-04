import { Pool, PoolClient } from 'pg';

let pool: Pool | null = null;

export function initPool(): void {
  if (pool) {
    return;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }

  pool = new Pool({
    connectionString,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000,
  });

  pool.on('error', (err: Error) => {
    console.error('Unexpected error on idle client', err);
  });
}

export async function query(sql: string, params?: any[]): Promise<any[]> {
  if (!pool) {
    initPool();
  }

  const client = await pool!.connect();
  try {
    const result = await client.query(sql, params);
    return result.rows;
  } finally {
    client.release();
  }
}

export async function queryOne(sql: string, params?: any[]): Promise<any> {
  const rows = await query(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function execute(sql: string, params?: any[]): Promise<any> {
  if (!pool) {
    initPool();
  }

  const client = await pool!.connect();
  try {
    const result = await client.query(sql, params);
    return {
      rowCount: result.rowCount,
      rows: result.rows,
    };
  } finally {
    client.release();
  }
}

export async function transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
  if (!pool) {
    initPool();
  }

  const client = await pool!.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
