import 'dotenv/config'
import { testConnection } from '../db/index.js'

try {
  const result = await testConnection()
  console.log('✅ 데이터베이스 연결 성공!')
  console.log('현재 서버 시간:', result.now)
  process.exit(0)
} catch (err) {
  console.error('❌ 데이터베이스 연결 실패:', err.message)
  process.exit(1)
}
