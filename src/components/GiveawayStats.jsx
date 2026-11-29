
import styles from './GiveawayStats.module.css'

function GiveawayStats() {
  const stats = [
    { number: '5+', label: 'Active Giveaways' },
    { number: '10K+', label: 'Happy Participants' },
    { number: '100+', label: 'Lucky Winners' },
    { number: '₹5L+', label: 'Rewards Distributed' },
  ]

  return (
    <section className={styles.statsSection}>
      {stats.map((item, index) => (
        <div className={styles.statCard} key={index}>
          <h2>{item.number}</h2>
          <p>{item.label}</p>
        </div>
      ))}
    </section>
  )
}

export default GiveawayStats
