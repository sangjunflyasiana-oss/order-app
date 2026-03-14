/**
 * order_app_db 데이터베이스 생성 스크립트
 * 데이터베이스가 없을 때만 실행: node scripts/create-database.js
 */
import 'dotenv/config'
import pg from 'pg'

const dbName = process.env.DB_NAME ?? 'order_app_db'

function getClientConfig() {
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL)
    url.pathname = '/postgres'
    return { connectionString: url.toString() }
  }
  return {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    database: 'postgres',
    user: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? '',
  }
}

const client = new pg.Client(getClientConfig())

async function createDatabase() {
  try {
    await client.connect()
    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    )
    if (res.rows.length > 0) {
      console.log(`✓ 데이터베이스 '${dbName}'가 이미 존재합니다.`)
    } else {
      await client.query(`CREATE DATABASE ${dbName}`)
      console.log(`✓ 데이터베이스 '${dbName}' 생성 완료`)
    }
  } catch (err) {
    console.error('데이터베이스 생성 실패:', err.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

createDatabase()
