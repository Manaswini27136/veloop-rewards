
import { useEffect, useState } from 'react'
import styles from './FeaturedGiveaways.module.css'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'

const demoGiveaways = [
  {
    _id: 'demo-iphone',
    title: 'iPhone Giveaway',
    description: 'Get a chance to win an exciting smartphone prize!',
    prize: { name: 'Premium Smartphone' },
    entryFee: { amount: 10, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'ACTIVE',
    demo: true,
    icon: '📱',
    category: 'Technology',
  },
  {
    _id: 'demo-headphones',
    title: 'Headphones Giveaway',
    description: 'Enter for a chance to win premium wireless headphones!',
    prize: { name: 'Wireless Headphones' },
    entryFee: { amount: 5, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'ACTIVE',
    demo: true,
    icon: '🎧',
    category: 'Audio',
  },
  {
    _id: 'demo-smartwatch',
    title: 'Smartwatch Giveaway',
    description: 'Discover your next favourite smart device!',
    prize: { name: 'Smartwatch' },
    entryFee: { amount: 8, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'UPCOMING',
    demo: true,
    icon: '⌚',
    category: 'Wearables',
  },
]

function FeaturedGiveaways() {
  const [giveaways, setGiveaways] = useState([])
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    async function fetchGiveaways() {
      try {
        const data = await apiRequest('/giveaways')

        const items = Array.isArray(data.giveaways)
          ? data.giveaways
          : Array.isArray(data)
          ? data
          : []

        if (items.length > 0) {
          setGiveaways(items)
        } else {
          setGiveaways(demoGiveaways)
          setIsDemo(true)
        }
      } catch (error) {
        console.error('Giveaway API error:', error)
        setGiveaways(demoGiveaways)
        setIsDemo(true)
      } finally {
        setLoading(false)
      }
    }

    fetchGiveaways()
  }, [])

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return styles.activeStatus
      case 'COMPLETED':
      case 'ENDED':
      case 'CANCELLED':
        return styles.endedStatus
      default:
        return styles.upcomingStatus
    }
  }

  const getPrizeIcon = (item) => {
    if (item.icon) return item.icon

    const name = item.prize?.name?.toLowerCase() || ''

    if (name.includes('iphone') || name.includes('phone')) return '📱'
    if (name.includes('headphone') || name.includes('earbud')) return '🎧'
    if (name.includes('watch')) return '⌚'
    if (name.includes('laptop')) return '💻'
    if (name.includes('tablet')) return '📲'

    return '🎁'
  }

  return (
    <section className={styles.giveawaySection} id="giveaways">
      <div className={styles.heading}>
        <span className={styles.sectionTag}>EXCLUSIVE REWARDS</span>
        <h2>Featured Giveaways</h2>
        <p>
          Discover exciting prizes, explore exclusive rewards and get your
          chance to win!
        </p>
      </div>

      {loading && (
        <div className={styles.loadingMessage}>
          <span className={styles.loader}></span>
          <p>Finding exciting giveaways for you...</p>
        </div>
      )}

      {!loading && isDemo && (
        <div className={styles.previewNotice} role="status">
          <span>ℹ️</span>
          Preview mode: Sample giveaways are displayed while the server is
          unavailable.
        </div>
      )}

      {!loading && giveaways.length === 0 && (
        <div className={styles.emptyState}>
          <span>🎁</span>
          <h3>No giveaways available</h3>
          <p>Check back soon for exciting rewards!</p>
        </div>
      )}

      {!loading && giveaways.length > 0 && (
        <div className={styles.cardContainer}>
          {giveaways.map((item) => {
            const status = item.status?.toUpperCase() || 'UPCOMING'

            const participantCount = Array.isArray(item.participants)
              ? item.participants.length
              : 0

            const totalSlots = item.totalSlots ?? 0

            const progress = totalSlots > 0
              ? Math.min((participantCount / totalSlots) * 100, 100)
              : 0

            return (
              <article className={styles.card} key={item._id}>
                <div className={styles.cardTop}>
                  <span className={styles.categoryTag}>
                    {item.category || 'SPECIAL REWARD'}
                  </span>

                  <span className={`${styles.status} ${getStatusClass(status)}`}>
                    <span className={styles.statusDot}></span>
                    {status}
                  </span>
                </div>

                <div className={styles.prizeImage}>
                  <span className={styles.prizeEmoji}>
                    {getPrizeIcon(item)}
                  </span>
                  <span className={styles.prizeDecoration}>✦</span>
                </div>

                <div className={styles.cardContent}>
                  <h3>{item.title}</h3>

                  <p className={styles.description}>
                    {item.description}
                  </p>

                  <div className={styles.prizeInfo}>
                    <span>YOUR REWARD</span>
                    <strong>
                      {item.prize?.name || 'Special Prize'}
                    </strong>
                  </div>

                  <div className={styles.detailsGrid}>
                    <div className={styles.detailItem}>
                      <span>ENTRY FEE</span>
                      <strong>
                        {(item.entryFee?.amount ?? 0).toLocaleString('en-IN')}{' '}
                        {item.entryFee?.currency || 'VEs'}
                      </strong>
                    </div>

                    <div className={styles.detailItem}>
                      <span>PARTICIPANTS</span>
                      <strong>
                        {participantCount} / {totalSlots || '—'}
                      </strong>
                    </div>
                  </div>

                  <div className={styles.progressSection}>
                    <div className={styles.progressText}>
                      <span>Participation</span>
                      <span>{Math.round(progress)}%</span>
                    </div>

                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <Link
                    to={`/giveaway/${item._id}`}
                    state={{ giveaway: item }}
                    className={styles.joinButton}
                  >
                    Explore Giveaway
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!loading && (
        <div className={styles.bottomNote}>
          <span>✨</span>
          More exciting rewards are waiting for you!
        </div>
      )}
    </section>
  )
}

export default FeaturedGiveaways
