
import { useEffect, useState } from 'react'
import styles from './Countdown.module.css'

function Countdown() {
  const targetDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  const calculateTime = () => {
    const difference = targetDate.getTime() - Date.now()

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    }
  }

  const [time, setTime] = useState(calculateTime)

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(calculateTime())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <section className={styles.section}>
      <h2>Giveaway Ending Soon!</h2>
      <p>Don't miss your chance to win exciting rewards.</p>

      <div className={styles.timer}>
        <div><strong>{time.days}</strong><span>Days</span></div>
        <div><strong>{time.hours}</strong><span>Hours</span></div>
        <div><strong>{time.minutes}</strong><span>Minutes</span></div>
        <div><strong>{time.seconds}</strong><span>Seconds</span></div>
      </div>
    </section>
  )
}

export default Countdown
