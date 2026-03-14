import { useState, useEffect } from 'react'
import './MenuCard.css'

function MenuCard({ item, onAddToCart }) {
  const [selectedOptions, setSelectedOptions] = useState(() => item.options.map(() => false))
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    setImageError(false)
  }, [item.id, item.imageUrl])

  const handleOptionChange = (index) => {
    setSelectedOptions((prev) => {
      const next = [...prev]
      next[index] = !next[index]
      return next
    })
  }

  const handleAddToCart = () => {
    const chosen = item.options.filter((_, i) => selectedOptions[i])
    onAddToCart(item, chosen)
  }

  const optionTotal = item.options.reduce((sum, opt, i) => sum + (selectedOptions[i] ? opt.addPrice : 0), 0)
  const displayPrice = item.basePrice + optionTotal

  return (
    <article className="menu-card">
      <div className="menu-card__image">
        {item.imageUrl && !imageError ? (
          <img src={item.imageUrl} alt={item.name} onError={() => setImageError(true)} />
        ) : (
          <div className="menu-card__image-placeholder" aria-hidden="true" />
        )}
      </div>
      <h3 className="menu-card__name">{item.name}</h3>
      <p className="menu-card__price">{displayPrice.toLocaleString()}원</p>
      <p className="menu-card__description">{item.description}</p>
      <div className="menu-card__options">
        {item.options.map((opt, i) => (
          <label key={`${opt.name}-${i}`} className="menu-card__option">
            <input
              type="checkbox"
              checked={selectedOptions[i]}
              onChange={() => handleOptionChange(i)}
            />
            <span>
              {opt.name}({opt.addPrice > 0 ? `+${opt.addPrice.toLocaleString()}원` : '+0원'})
            </span>
          </label>
        ))}
      </div>
      <button type="button" className="menu-card__add-btn" onClick={handleAddToCart}>
        담기
      </button>
    </article>
  )
}

export default MenuCard
