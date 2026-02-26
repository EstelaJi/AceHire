import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { config } from '../config';

// 创建连接池
export const pool = new Pool({
  connectionString: config.postgresUrl,
  max: 20, // 最大连接数
  idleTimeoutMillis: 30000, // 连接空闲超时时间
  connectionTimeoutMillis: 2000, // 连接超时时间
});

// 监听连接池错误
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// 数据库查询辅助函数
export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  const result = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  console.log('Executed query', { text: text.substring(0, 50), duration, rows: result.rowCount });
  return result;
}

// 事务辅助函数
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

// 初始化数据库表
export async function initDatabase(): Promise<void> {
  const fs = await import('fs');
  const path = await import('path');
  const { seedDatabase } = await import('./seed');

  const initSqlPath = path.join(__dirname, 'init.sql');
  const initSql = fs.readFileSync(initSqlPath, 'utf-8');

  await pool.query(initSql);
  console.log('Database initialized successfully');

  // 导入初始数据
  await seedDatabase();
}

// 关闭连接池
export async function closePool(): Promise<void> {
  await pool.end();
}
