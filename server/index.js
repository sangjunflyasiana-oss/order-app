import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import menusRouter from './routes/menus.js'
import ordersRouter from './routes/orders.js'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'COZY API Server' })
})

app.use('/api/menus', menusRouter)
app.use('/api/orders', ordersRouter)

const basePort = parseInt(PORT, 10) || 3000
const maxTries = 10

function startServer(port, triesLeft = maxTries) {
  const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
    if (port !== basePort) {
      console.log(`(포트 ${basePort}이 사용 중이어서 ${port}번으로 실행됨)`)
    }
  })
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && triesLeft > 1) {
      console.log(`포트 ${port} 사용 중, ${port + 1}번 시도 중...`)
      server.close(() => startServer(port + 1, triesLeft - 1))
    } else if (err.code === 'EADDRINUSE') {
      console.error(`사용 가능한 포트를 찾지 못했습니다. (${basePort}~${basePort + maxTries - 1} 시도)`)
      process.exit(1)
    } else {
      throw err
    }
  })
}
startServer(basePort)
