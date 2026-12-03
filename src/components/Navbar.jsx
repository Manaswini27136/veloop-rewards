
import { useState } from 'react'
import styles from './Navbar.module.css'
import { loginUser, logoutUser, getLoggedInUser } from '../services/api'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [user, setUser] = useState(getLoggedInUser)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const loggedInUser = await loginUser(email, password)
      setUser(loggedInUser)
      setShowLogin(false)
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    logoutUser()
    setUser(null)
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

        {user ? (
          <div>
            <span>{user.name}</span>
            <button
              className={styles.loginButton}
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            className={styles.loginButton}
            onClick={() => setShowLogin(true)}
          >
            Sign In
          </button>
        )}
      </nav>

      {showLogin && (
        <div
          className={styles.loginOverlay}
          onClick={() => setShowLogin(false)}
        >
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
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              {error && <p role="alert">{error}</p>}

              <button
                type="submit"
                className={styles.submitLogin}
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
