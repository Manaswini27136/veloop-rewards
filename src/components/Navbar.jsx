import { useState } from 'react'
import styles from './Navbar.module.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        VELOOP<span> REWARDS</span>
      </div>

      <button
        className={styles.menuButton}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div
        className={`${styles.links} ${
          menuOpen ? styles.linksOpen : ''
        }`}
      >
        <a href="#giveaways" onClick={closeMenu}>Giveaways</a>
        <a href="#winners" onClick={closeMenu}>Winners</a>
        <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
        <a href="#faq" onClick={closeMenu}>FAQ</a>
      </div>

      <button className={styles.loginButton}>
        Sign In
      </button>
    </nav>
  )
}

export default Navbar