/**
 * 메뉴 및 옵션 시드 데이터 삽입
 * 실행: node scripts/seed.js
 */
import 'dotenv/config'
import { pool } from '../db/index.js'

const SEED_MENUS = [
  { name: '아메리카노(ICE)', description: '시원한 아이스아메리카노', basePrice: 4000, imageUrl: '/images/americano-ice.png' },
  { name: '아메리카노(HOT)', description: '따뜻한 핫 아메리카노', basePrice: 4000, imageUrl: '/images/americano-hot.png' },
  { name: '카페라떼', description: '부드러운 카페라떼', basePrice: 5000, imageUrl: '/images/caffe-latte.png' },
]

const SEED_OPTIONS = [
  { name: '샷추가', addPrice: 500 },
  { name: '시럽 추가', addPrice: 0 },
]

async function seed() {
  const client = await pool.connect()
  try {
    const count = await client.query('SELECT COUNT(*) FROM menus')
    if (parseInt(count.rows[0].count, 10) > 0) {
      console.log('✓ 메뉴가 이미 존재합니다. 시드를 건너뜁니다.')
      return
    }

    for (const m of SEED_MENUS) {
      await client.query(
        `INSERT INTO menus (name, description, base_price, image_url, stock_quantity)
         VALUES ($1, $2, $3, $4, 10)`,
        [m.name, m.description, m.basePrice, m.imageUrl]
      )
    }

    const menuIds = await client.query('SELECT id FROM menus ORDER BY id')
    for (const opt of SEED_OPTIONS) {
      for (const row of menuIds.rows) {
        await client.query(
          'INSERT INTO options (name, add_price, menu_id) VALUES ($1, $2, $3)',
          [opt.name, opt.addPrice, row.id]
        )
      }
    }

    console.log('✓ 메뉴 및 옵션 시드 데이터 삽입 완료')
  } catch (err) {
    console.error('시드 실패:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

seed()
