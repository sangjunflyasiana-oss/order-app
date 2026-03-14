/**
 * 메뉴 및 재고 API
 * GET /api/menus - 메뉴 목록 + 옵션
 * PATCH /api/menus/:menuId/inventory - 재고 수정
 */
import { Router } from 'express'
import { query } from '../db/index.js'

const router = Router()

// GET /api/menus - 메뉴 목록 (옵션 포함)
router.get('/', async (req, res) => {
  try {
    const menuResult = await query(
      `SELECT id, name, description, base_price, image_url, stock_quantity 
       FROM menus ORDER BY id`
    )
    const menus = menuResult.rows

    const optionsResult = await query(
      `SELECT id, name, add_price, menu_id FROM options ORDER BY menu_id, id`
    )
    const optionsByMenu = optionsResult.rows.reduce((acc, o) => {
      if (!acc[o.menu_id]) acc[o.menu_id] = []
      acc[o.menu_id].push({
        id: o.id,
        name: o.name,
        addPrice: o.add_price,
      })
      return acc
    }, {})

    const result = menus.map((m) => ({
      id: m.id,
      name: m.name,
      description: m.description ?? '',
      basePrice: m.base_price,
      imageUrl: m.image_url ?? null,
      stockQuantity: m.stock_quantity,
      options: optionsByMenu[m.id] ?? [],
    }))

    res.json(result)
  } catch (err) {
    console.error('메뉴 조회 실패:', err)
    res.status(500).json({ error: '메뉴 조회에 실패했습니다.' })
  }
})

// PATCH /api/menus/:menuId/inventory - 재고 수정
router.patch('/:menuId/inventory', async (req, res) => {
  const menuId = parseInt(req.params.menuId, 10)
  const { delta, quantity } = req.body

  if (Number.isNaN(menuId)) {
    return res.status(400).json({ error: '유효하지 않은 메뉴 ID입니다.' })
  }

  try {
    let newQty
    if (typeof delta === 'number') {
      const current = await query(
        'SELECT stock_quantity FROM menus WHERE id = $1',
        [menuId]
      )
      if (current.rows.length === 0) {
        return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' })
      }
      newQty = Math.max(0, current.rows[0].stock_quantity + delta)
    } else if (typeof quantity === 'number') {
      newQty = Math.max(0, quantity)
    } else {
      return res.status(400).json({ error: 'delta 또는 quantity가 필요합니다.' })
    }

    await query(
      'UPDATE menus SET stock_quantity = $1 WHERE id = $2',
      [newQty, menuId]
    )

    res.json({ menuId, stockQuantity: newQty })
  } catch (err) {
    console.error('재고 수정 실패:', err)
    res.status(500).json({ error: '재고 수정에 실패했습니다.' })
  }
})

export default router
