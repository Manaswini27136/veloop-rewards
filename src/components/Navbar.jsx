
import { useState } from 'react'
import styles from './Navbar.module.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLogin(event) {
    event.preventDefault()
    alert('Demo Sign In successful! Backend authentication is not connected yet.')
    setShowLogin(false)
  }

  return (
    <>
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

        <div className={`${styles.links} ${menuOpen ? styles.linksOpen : ''}`}>
          <a href="#giveaways" onClick={closeMenu}>Giveaways</a>
          <a href="#winners" onClick={closeMenu}>Winners</a>
          <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
        </div>

        <button
          className={styles.loginButton}
          onClick={() => setShowLogin(true)}
        >
          Sign In
        </button>
      </nav>

      {showLogin && (
        <div className={styles.loginOverlay} onClick={() => setShowLogin(false)}>
          <div
            className={styles.loginModal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.closeLogin}
              onClick={() => setShowLogin(false)}
              aria-label="Close sign in"
            >
              ✕
            </button>

            <h2>Welcome Back!</h2>
            <p>Sign in to VELOOP Rewards</p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>
              <input type="email" placeholder="Enter your email" required />

              <label>Password</label>
              <input type="password" placeholder="Enter your password" required />

              <button type="submit" className={styles.submitLogin}>
                Sign In
              </button>
            </form>

            <p className={styles.loginNote}>
              Demo interface – authentication is not connected.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
