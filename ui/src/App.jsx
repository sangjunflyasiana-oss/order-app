import { useState, useEffect, useCallback } from 'react'
import Navbar from './components/Navbar'
import MenuCard from './components/MenuCard'
import Cart from './components/Cart'
import Admin from './components/Admin'
import * as api from './api'
import './App.css'

function getMergeKey(menuId, optionNames) {
  return `${menuId}-${[...optionNames].sort().join(',')}`
}

function App() {
  const [currentTab, setCurrentTab] = useState('order')
  const [cart, setCart] = useState([])
  const [menus, setMenus] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  const fetchMenus = useCallback(async () => {
    try {
      const data = await api.getMenus()
      setMenus(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('메뉴 로드 실패:', err)
      setToast('메뉴를 불러오지 못했습니다. 백엔드 서버(server)가 실행 중인지 확인해주세요.')
      setMenus([])
    }
  }, [])

  const fetchOrders = useCallback(async () => {
    try {
      const data = await api.getOrders()
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('주문 로드 실패:', err)
      setToast('주문 목록을 불러오지 못했습니다.')
      setOrders([])
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        await Promise.all([fetchMenus(), fetchOrders()])
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [fetchMenus, fetchOrders])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(id)
  }, [toast])

  const addToCart = (item, chosenOptions) => {
    const optionNames = chosenOptions.map((o) => o.name)
    const addPrice = chosenOptions.reduce((sum, o) => sum + o.addPrice, 0)
    const unitPrice = item.basePrice + addPrice
    const mergeKey = getMergeKey(item.id, optionNames)

    setCart((prev) => {
      const found = prev.find((it) => it.mergeKey === mergeKey)
      if (found) {
        return prev.map((it) =>
          it.mergeKey === mergeKey
            ? { ...it, quantity: it.quantity + 1, subtotal: it.unitPrice * (it.quantity + 1) }
            : it
        )
      }
      return [
        ...prev,
        {
          lineId: `${mergeKey}-${Date.now()}`,
          mergeKey,
          menuId: item.id,
          name: item.name,
          optionNames,
          quantity: 1,
          unitPrice,
          subtotal: unitPrice,
        },
      ]
    })
    setToast('장바구니에 담겼습니다.')
  }

  const updateQuantity = (lineId, delta) => {
    setCart((prev) => {
      const item = prev.find((it) => it.lineId === lineId)
      if (!item) return prev
      const newQty = item.quantity + delta
      if (newQty <= 0) return prev.filter((it) => it.lineId !== lineId)
      return prev.map((it) =>
        it.lineId === lineId
          ? { ...it, quantity: newQty, subtotal: it.unitPrice * newQty }
          : it
      )
    })
  }

  const handleOrder = async () => {
    if (cart.length === 0) {
      setToast('장바구니에 메뉴를 담아주세요.')
      return
    }
    const total = cart.reduce((sum, it) => sum + it.subtotal, 0)
    const items = cart.map(({ menuId, name, optionNames, quantity, unitPrice, subtotal }) => ({
      menuId,
      menuName: name,
      optionNames,
      quantity,
      unitPrice,
      subtotal,
    }))

    try {
      await api.createOrder({ items, totalAmount: total })
      setToast('주문이 접수되었습니다.')
      setCart([])
      await fetchMenus()
      await fetchOrders()
    } catch (err) {
      setToast(err.message || '주문에 실패했습니다.')
    }
  }

  const updateOrderStatus = async (orderId, nextStatus) => {
    try {
      await api.updateOrderStatus(orderId, nextStatus)
      await fetchOrders()
    } catch (err) {
      setToast(err.message || '상태 변경에 실패했습니다.')
    }
  }

  const updateInventory = async (menuId, delta) => {
    try {
      await api.updateInventory(menuId, delta)
      await fetchMenus()
    } catch (err) {
      setToast(err.message || '재고 수정에 실패했습니다.')
    }
  }

  const inventory = Object.fromEntries(menus.map((m) => [m.id, m.stockQuantity ?? 0]))

  const menuItemsForCard = menus.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description ?? '',
    basePrice: m.basePrice,
    imageUrl: m.imageUrl ?? null,
    stockQuantity: m.stockQuantity ?? 0,
    options: (m.options ?? []).map((o) => ({ id: o.id, name: o.name, addPrice: o.addPrice })),
  }))

  if (loading) {
    return (
      <div className="app-wrapper">
        <p className="app-loading">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="app-wrapper">
      <Navbar currentTab={currentTab} onTabChange={setCurrentTab} />
      <main className="app-main">
        {currentTab === 'order' && (
          <>
            <section className="menu-section" aria-label="메뉴 목록">
              <h2 className="menu-section__title">메뉴</h2>
              <div className="menu-grid">
                {menuItemsForCard.map((item) => (
                  <MenuCard key={item.id} item={item} onAddToCart={addToCart} />
                ))}
              </div>
            </section>
            <aside className="cart-wrap">
              <Cart items={cart} onOrder={handleOrder} onQuantityChange={updateQuantity} />
            </aside>
          </>
        )}
        {currentTab === 'admin' && (
          <Admin
            orders={orders}
            inventory={inventory}
            menuItems={menuItemsForCard}
            onInventoryChange={updateInventory}
            onOrderStatusChange={updateOrderStatus}
          />
        )}
      </main>
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
