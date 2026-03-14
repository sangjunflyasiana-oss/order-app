import './Admin.css'

const ORDER_STATUS = ['주문 접수', '제조 중', '제조 완료']

function formatOrderDate(date) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return '날짜 없음'
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function formatOrderItems(items) {
  return (items ?? [])
    .map((it) => {
      const opts = it.optionNames.length ? ` (${it.optionNames.join(', ')})` : ''
      return `${it.name}${opts} x ${it.quantity}`
    })
    .join(', ')
}

function Admin({ orders, inventory, menuItems, onInventoryChange, onOrderStatusChange }) {
  const counts = {
    total: orders.length,
    received: orders.filter((o) => o.status === '주문 접수').length,
    inProgress: orders.filter((o) => o.status === '제조 중').length,
    completed: orders.filter((o) => o.status === '제조 완료').length,
  }

  const getStockStatus = (qty) => {
    if (qty === 0) return '품절'
    if (qty < 5) return '주의'
    return '정상'
  }

  const getNextStatus = (current) => {
    const idx = ORDER_STATUS.indexOf(current)
    return idx < ORDER_STATUS.length - 1 ? ORDER_STATUS[idx + 1] : null
  }

  const getButtonLabel = (current) => {
    const next = getNextStatus(current)
    if (!next) return '완료'
    if (next === '제조 중') return '제조 시작'
    if (next === '제조 완료') return '제조 완료'
    return next
  }

  return (
    <div className="admin">
      <section className="admin__section admin-dashboard">
        <h2 className="admin__title">관리자 대시보드</h2>
        <div className="admin-dashboard__grid">
          <div className="admin-dashboard__card">
            <span className="admin-dashboard__label">총 주문</span>
            <span className="admin-dashboard__value">{counts.total}</span>
          </div>
          <div className="admin-dashboard__card">
            <span className="admin-dashboard__label">주문 접수</span>
            <span className="admin-dashboard__value">{counts.received}</span>
          </div>
          <div className="admin-dashboard__card">
            <span className="admin-dashboard__label">제조 중</span>
            <span className="admin-dashboard__value">{counts.inProgress}</span>
          </div>
          <div className="admin-dashboard__card">
            <span className="admin-dashboard__label">제조 완료</span>
            <span className="admin-dashboard__value">{counts.completed}</span>
          </div>
        </div>
      </section>

      <section className="admin__section admin-inventory">
        <h2 className="admin__title">재고 현황</h2>
        <div className="admin-inventory__grid">
          {menuItems.map((item) => {
            const qty = inventory[item.id] ?? item.stockQuantity ?? 0
            const status = getStockStatus(qty)
            return (
              <div key={item.id} className="admin-inventory__card">
                <span className="admin-inventory__name">{item.name}</span>
                <div className="admin-inventory__row">
                  <span className="admin-inventory__qty">{qty}개</span>
                  <span className="admin-inventory__row-sep" aria-hidden="true">·</span>
                  <span className={`admin-inventory__status admin-inventory__status--${status === '정상' ? 'normal' : status === '주의' ? 'warning' : 'soldout'}`}>
                    {status}
                  </span>
                </div>
                <div className="admin-inventory__controls">
                  <button
                    type="button"
                    className="admin-inventory__btn"
                    onClick={() => onInventoryChange(item.id, -1)}
                    disabled={qty <= 0}
                    aria-label="재고 감소"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="admin-inventory__btn"
                    onClick={() => onInventoryChange(item.id, 1)}
                    aria-label="재고 증가"
                  >
                    +
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="admin__section admin-orders">
        <h2 className="admin__title">주문 현황</h2>
        {orders.length === 0 ? (
          <p className="admin-orders__empty">접수된 주문이 없습니다.</p>
        ) : (
          <ul className="admin-orders__list">
            {[...orders].reverse().map((order) => {
              const isComplete = order.status === '제조 완료'
              return (
                <li key={order.id} className="admin-orders__item">
                  <div className="admin-orders__info">
                    <span className="admin-orders__date">{formatOrderDate(order.createdAt)}</span>
                    <span className="admin-orders__menu">{formatOrderItems(order.items)}</span>
                  </div>
                  <div className="admin-orders__right">
                    <span className="admin-orders__price">{order.total?.toLocaleString() ?? '0'}원</span>
                    <button
                      type="button"
                      className={`admin-orders__status-btn ${isComplete ? 'admin-orders__status-btn--complete' : ''}`}
                      onClick={() => {
                        const next = getNextStatus(order.status)
                        if (next) onOrderStatusChange(order.id, next)
                      }}
                      disabled={!getNextStatus(order.status)}
                    >
                      {getButtonLabel(order.status)}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Admin
