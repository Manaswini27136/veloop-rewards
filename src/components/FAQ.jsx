
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import styles from './FAQ.module.css'

function FAQ() {
  const [activeIndex, setActiveIndex] = useState(null)

  const questions = [
    {
      question: 'What is VELOOP Rewards?',
      answer: 'VELOOP Rewards is a platform where members can participate in exciting giveaways and win amazing prizes.'
    },
    {
      question: 'How can I join a giveaway?',
      answer: 'Choose an active giveaway, check the entry fee, and click Join Giveaway to confirm your participation.'
    },
    {
      question: 'What are VEs?',
      answer: 'VEs are reward credits used to participate in selected giveaways.'
    },
    {
      question: 'Can I join multiple giveaways?',
      answer: 'Yes! You can participate in multiple active giveaways if you have enough balance.'
    },
    {
      question: 'How will I know if I win?',
      answer: 'Winner announcements will be displayed in the Winners section after the giveaway ends.'
    },
    {
      question: 'How can I claim my prize?',
      answer: 'If you win, follow the claim instructions displayed on the platform to receive your prize.'
    }
  ]

  return (
    <section className={styles.section} id="faq">
      <div className={styles.heading}>
        <h2>Frequently Asked Questions</h2>
        <p>Everything you need to know about VELOOP Rewards.</p>
      </div>

      <div className={styles.faqContainer}>
        {questions.map((item, index) => (
          <div className={styles.faqItem} key={index}>
            <button
              className={styles.question}
              onClick={() =>
                setActiveIndex(activeIndex === index ? null : index)
              }
            >
              {item.question}
              <ChevronDown
                className={activeIndex === index ? styles.rotate : ''}
              />
            </button>

            {activeIndex === index && (
              <p className={styles.answer}>{item.answer}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default FAQ
