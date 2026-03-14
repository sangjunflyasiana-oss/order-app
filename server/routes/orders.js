/**
 * 주문 API
 * GET /api/orders - 주문 목록
 * GET /api/orders/:orderId - 주문 단건
 * POST /api/orders - 주문 생성
 * PATCH /api/orders/:orderId - 주문 상태 변경
 */
import { Router } from 'express'
import { pool, query } from '../db/index.js'

const router = Router()
const VALID_STATUSES = ['주문 접수', '제조 중', '제조 완료']

// GET /api/orders - 주문 목록 (최신순)
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT o.id, o.created_at, o.status, o.total_amount
      FROM orders o
      ORDER BY o.created_at DESC
    `)

    const orders = result.rows
    const orderIds = orders.map((o) => o.id)

    if (orderIds.length === 0) {
      return res.json(orders.map((o) => formatOrder(o, [])))
    }

    const itemsResult = await query(
      `SELECT order_id, menu_name, quantity, unit_price, option_names, subtotal
       FROM order_items WHERE order_id = ANY($1)`,
      [orderIds]
    )

    const itemsByOrder = itemsResult.rows.reduce((acc, row) => {
      if (!acc[row.order_id]) acc[row.order_id] = []
      acc[row.order_id].push({
        name: row.menu_name,
        optionNames: row.option_names ? row.option_names.split(', ').filter(Boolean) : [],
        quantity: row.quantity,
        unitPrice: row.unit_price,
        subtotal: row.subtotal,
      })
      return acc
    }, {})

    const response = orders.map((o) =>
      formatOrder(o, itemsByOrder[o.id] ?? [])
    )
    res.json(response)
  } catch (err) {
    console.error('주문 목록 조회 실패:', err)
    res.status(500).json({ error: '주문 목록 조회에 실패했습니다.' })
  }
})

// GET /api/orders/:orderId - 주문 단건
router.get('/:orderId', async (req, res) => {
  const orderId = parseInt(req.params.orderId, 10)
  if (Number.isNaN(orderId)) {
    return res.status(400).json({ error: '유효하지 않은 주문 ID입니다.' })
  }

  try {
    const orderResult = await query(
      'SELECT id, created_at, status, total_amount FROM orders WHERE id = $1',
      [orderId]
    )
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    }

    const itemsResult = await query(
      `SELECT menu_name, quantity, unit_price, option_names, subtotal
       FROM order_items WHERE order_id = $1`,
      [orderId]
    )

    const items = itemsResult.rows.map((row) => ({
      name: row.menu_name,
      optionNames: row.option_names ? row.option_names.split(', ').filter(Boolean) : [],
      quantity: row.quantity,
      unitPrice: row.unit_price,
      subtotal: row.subtotal,
    }))

    res.json(formatOrder(orderResult.rows[0], items))
  } catch (err) {
    console.error('주문 조회 실패:', err)
    res.status(500).json({ error: '주문 조회에 실패했습니다.' })
  }
})

// POST /api/orders - 주문 생성
router.post('/', async (req, res) => {
  const { items, totalAmount } = req.body

  if (!Array.isArray(items) || items.length === 0 || typeof totalAmount !== 'number') {
    return res.status(400).json({ error: 'items 배열과 totalAmount가 필요합니다.' })
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const orderResult = await client.query(
      'INSERT INTO orders (total_amount) VALUES ($1) RETURNING id, created_at, status, total_amount',
      [totalAmount]
    )
    const order = orderResult.rows[0]

    for (const it of items) {
      const { menuId, menuName, quantity, optionNames, unitPrice, subtotal } = it
      const optStr = Array.isArray(optionNames)
        ? optionNames.join(', ')
        : String(optionNames ?? '')

      await client.query(
        `INSERT INTO order_items (order_id, menu_id, menu_name, quantity, unit_price, option_names, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.id, menuId, menuName, quantity, unitPrice, optStr, subtotal]
      )

      // 주문 확정 시 재고 차감
      await client.query(
        'UPDATE menus SET stock_quantity = GREATEST(0, stock_quantity - $1) WHERE id = $2',
        [quantity, menuId]
      )
    }

    await client.query('COMMIT')

    const itemsData = items.map((it) => ({
      name: it.menuName,
      optionNames: Array.isArray(it.optionNames) ? it.optionNames : [],
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      subtotal: it.subtotal,
    }))

    res.status(201).json(formatOrder(order, itemsData))
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('주문 생성 실패:', err)
    res.status(500).json({ error: '주문 생성에 실패했습니다.' })
  } finally {
    client.release()
  }
})

// PATCH /api/orders/:orderId - 주문 상태 변경
router.patch('/:orderId', async (req, res) => {
  const orderId = parseInt(req.params.orderId, 10)
  const { status } = req.body

  if (Number.isNaN(orderId)) {
    return res.status(400).json({ error: '유효하지 않은 주문 ID입니다.' })
  }
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status는 ${VALID_STATUSES.join(', ')} 중 하나여야 합니다.`,
    })
  }

  try {
    const result = await query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id, created_at, status, total_amount',
      [status, orderId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    }

    const itemsResult = await query(
      `SELECT menu_name, quantity, unit_price, option_names, subtotal
       FROM order_items WHERE order_id = $1`,
      [orderId]
    )
    const items = itemsResult.rows.map((row) => ({
      name: row.menu_name,
      optionNames: row.option_names ? row.option_names.split(', ').filter(Boolean) : [],
      quantity: row.quantity,
      unitPrice: row.unit_price,
      subtotal: row.subtotal,
    }))

    res.json(formatOrder(result.rows[0], items))
  } catch (err) {
    console.error('주문 상태 변경 실패:', err)
    res.status(500).json({ error: '주문 상태 변경에 실패했습니다.' })
  }
})

function formatOrder(row, items) {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status,
    total: row.total_amount,
    items,
  }
}

export default router
