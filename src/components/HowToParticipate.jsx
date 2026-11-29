
import styles from './HowToParticipate.module.css'

function HowToParticipate() {
  const steps = [
    {
      number: '01',
      icon: '👤',
      title: 'Create an Account',
      description: 'Sign in or register for your VELOOP Rewards account.',
    },
    {
      number: '02',
      icon: '🎁',
      title: 'Choose a Giveaway',
      description: 'Explore exciting prizes and select your favourite giveaway.',
    },
    {
      number: '03',
      icon: '🎟️',
      title: 'Join the Giveaway',
      description: 'Check your VEs balance and confirm your entry.',
    },
    {
      number: '04',
      icon: '🏆',
      title: 'Win Amazing Prizes',
      description: 'Wait for the winner announcement and claim your reward!',
    },
  ]

  return (
    <section className={styles.section} id="how-it-works">
      <div className={styles.heading}>
        <h2>How to Participate</h2>
        <p>Four simple steps to get a chance to win amazing rewards.</p>
      </div>

      <div className={styles.stepsContainer}>
        {steps.map((step) => (
          <div className={styles.stepCard} key={step.number}>
            <span className={styles.number}>{step.number}</span>
            <div className={styles.icon}>{step.icon}</div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowToParticipate
