
import styles from './FeaturedGiveaways.module.css'
import { Link } from 'react-router-dom'
import { giveaways } from '../data/giveawayData'

function FeaturedGiveaways() {
  return (
    <section className={styles.giveawaySection} id="giveaways">
      <div className={styles.heading}>
        <h2>Featured Giveaways</h2>
        <p>Discover exciting prizes and your chance to win!</p>
      </div>

      <div className={styles.cardContainer}>
        {giveaways.map((item) => (
          <div className={styles.card} key={item.id}>
            <div className={styles.prizeImage}>
              <span>{item.image}</span>
            </div>

            <span
              className={`${styles.status} ${
                item.status === 'ACTIVE'
                  ? 'bg-success text-white'
                  : item.status === 'ENDED'
                  ? 'bg-secondary text-white'
                  : 'bg-warning text-dark'
              }`}
            >
              {item.status}
            </span>

            <h3>{item.name}</h3>
            <p>{item.description}</p>

            <div className={styles.fee}>
              Entry Fee: <strong>{item.fee.toLocaleString('en-IN')} {item.currency}</strong>
            </div>

            <Link
              to={`/giveaway/${item.id}`}
              className={styles.joinButton}
            >
              View Details
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

export default FeaturedGiveaways
