import { useState } from 'react'
import Navbar from './components/Navbar'
import MenuCard from './components/MenuCard'
import Cart from './components/Cart'
import { menuItems } from './data/menu'
import './App.css'

function getMergeKey(menuId, optionNames) {
  return `${menuId}-${[...optionNames].sort().join(',')}`
}

function App() {
  const [currentTab, setCurrentTab] = useState('order')
  const [cart, setCart] = useState([])
  const [toast, setToast] = useState(null)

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
          name: item.name,
          optionNames,
          quantity: 1,
          unitPrice,
          subtotal: unitPrice,
        },
      ]
    })
    setToast('장바구니에 담겼습니다.')
    setTimeout(() => setToast(null), 2000)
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

  const handleOrder = () => {
    if (cart.length === 0) {
      setToast('장바구니에 메뉴를 담아주세요.')
      setTimeout(() => setToast(null), 2000)
      return
    }
    setToast('주문이 접수되었습니다.')
    setTimeout(() => setToast(null), 2000)
    setCart([])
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
                {menuItems.map((item) => (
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
          <section className="admin-placeholder">
            <p>관리자 화면은 추후 구현 예정입니다.</p>
          </section>
        )}
      </main>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
