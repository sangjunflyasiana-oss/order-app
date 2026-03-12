import './Cart.css'

function Cart({ items, onOrder, onQuantityChange }) {
  const total = items.reduce((sum, it) => sum + it.subtotal, 0)
  const isEmpty = items.length === 0

  return (
    <section className="cart" aria-labelledby="cart-title">
      <h2 id="cart-title" className="cart__title">
        <span className="cart__title-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </span>
        장바구니
      </h2>
      <div className="cart__body">
        <div className="cart__left">
          {isEmpty ? (
            <p className="cart__empty">장바구니가 비어 있습니다.</p>
          ) : (
            <ul className="cart__list">
              {items.map((it) => (
                <li key={it.lineId} className="cart__item">
                  <div className="cart__item-info">
                    <span className="cart__item-desc">
                      {it.name}
                      {it.optionNames.length > 0 && ` (${it.optionNames.join(', ')})`}
                    </span>
                    <div className="cart__item-qty">
                      <button
                        type="button"
                        className="cart__qty-btn"
                        onClick={() => onQuantityChange(it.lineId, -1)}
                        aria-label="수량 줄이기"
                      >
                        −
                      </button>
                      <span className="cart__item-num">{it.quantity}</span>
                      <button
                        type="button"
                        className="cart__qty-btn"
                        onClick={() => onQuantityChange(it.lineId, 1)}
                        aria-label="수량 늘리기"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <span className="cart__item-price">{it.subtotal.toLocaleString()}원</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="cart__right">
          <p className="cart__total">총 금액 <strong className="cart__total-amount">{total.toLocaleString()}원</strong></p>
          <button
            type="button"
            className="cart__order-btn"
            onClick={onOrder}
            disabled={isEmpty}
          >
            주문하기
          </button>
        </div>
      </div>
    </section>
  )
}

export default Cart
