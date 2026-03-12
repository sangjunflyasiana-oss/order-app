import './Navbar.css'

function Navbar({ currentTab, onTabChange }) {
  return (
    <header className="navbar">
      <div className="navbar__logo" onClick={() => onTabChange('order')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onTabChange('order')}>
        COZY
      </div>
      <nav className="navbar__tabs">
        <button
          type="button"
          className={`navbar__tab ${currentTab === 'order' ? 'navbar__tab--active' : ''}`}
          onClick={() => onTabChange('order')}
        >
          주문하기
        </button>
        <button
          type="button"
          className={`navbar__tab ${currentTab === 'admin' ? 'navbar__tab--active' : ''}`}
          onClick={() => onTabChange('admin')}
        >
          관리자
        </button>
      </nav>
    </header>
  )
}

export default Navbar
