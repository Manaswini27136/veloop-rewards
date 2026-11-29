
import styles from './GiveawayRules.module.css'

function GiveawayRules() {
  const rules = [
    'Only registered VELOOP members can participate.',
    'Participants must have sufficient balance to join.',
    'Entry fees will be deducted after confirmation.',
    'Each giveaway has a specific start and end date.',
    'Winners will be announced after the giveaway ends.',
    'Winners must submit the required details to claim prizes.',
    'False information or misuse may lead to disqualification.',
    'All giveaway decisions are subject to the applicable terms.'
  ]

  return (
    <section className={styles.section} id="rules">
      <div className={styles.heading}>
        <h2>Giveaway Rules & Conditions</h2>
        <p>Please read the rules before participating.</p>
      </div>

      <div className={styles.rulesCard}>
        <ol>
          {rules.map((rule, index) => (
            <li key={index}>{rule}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default GiveawayRules
