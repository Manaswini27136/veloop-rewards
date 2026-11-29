
import { ShieldCheck, Gift, Users, Headphones } from 'lucide-react'
import styles from './TrustSection.module.css'

function TrustSection() {
  const features = [
    {
      icon: <ShieldCheck />,
      title: 'Safe & Secure',
      description: 'Your participation and account details are handled with care.'
    },
    {
      icon: <Gift />,
      title: 'Exciting Rewards',
      description: 'Explore exciting giveaways and amazing prizes.'
    },
    {
      icon: <Users />,
      title: 'Growing Community',
      description: 'Be part of a community of reward enthusiasts.'
    },
    {
      icon: <Headphones />,
      title: 'Member Support',
      description: 'Get help whenever you need assistance.'
    }
  ]

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <h2>Why Choose VELOOP Rewards?</h2>
        <p>A rewarding experience designed with our members in mind.</p>
      </div>

      <div className={styles.features}>
        {features.map((feature, index) => (
          <div className={styles.featureCard} key={index}>
            <div className={styles.icon}>{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default TrustSection
