/**
 * 데이터베이스 테이블 초기화 스크립트
 * 실행: node scripts/init-db.js
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool } from '../db/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function initDb() {
  try {
    const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql')
    const sql = fs.readFileSync(schemaPath, 'utf-8')
    await pool.query(sql)
    console.log('✓ 테이블 생성 완료 (menus, options, orders, order_items)')
  } catch (err) {
    console.error('테이블 생성 실패:', err.message)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

initDb()
