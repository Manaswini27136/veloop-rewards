
import { useState, useEffect } from 'react'
import styles from './WinnersSection.module.css'
import PrizeClaimModal from './PrizeClaimModal'

const currentUserId = 'user-001'

const previousWinners = [
  {
    id: 'winner-1',
    userId: 'user-001',
    maskedId: 'VE•••001',
    prize: 'AirPods',
    emoji: '🎧',
    type: 'PHYSICAL',
    claimStatus: 'NOT_SUBMITTED'
  },
  {
    id: 'winner-2',
    userId: 'user-002',
    maskedId: 'VE•••002',
    prize: '₹500 Gift Voucher',
    emoji: '🎁',
    type: 'GIFT_CARD',
    claimStatus: 'PROCESSING'
  },
  {
    id: 'winner-3',
    userId: 'user-003',
    maskedId: 'VE•••003',
    prize: 'Smart Watch',
    emoji: '⌚',
    type: 'PHYSICAL',
    claimStatus: 'COMPLETED'
  }
]

function WinnersSection() {
  const [activeTab, setActiveTab] = useState('latest')
  const [selectedWinner, setSelectedWinner] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const [claimStatuses, setClaimStatuses] = useState(
    Object.fromEntries(
      previousWinners.map(winner => [
        winner.id,
        winner.claimStatus
      ])
    )
  )

  const statusLabels = {
    NOT_SUBMITTED: 'Not Submitted',
    SUBMITTED: 'Submitted',
    PROCESSING: 'Processing',
    COMPLETED: 'Completed',
    EXPIRED: 'Expired'
  }

  // Automatic slider
  useEffect(() => {
    if (activeTab !== 'previous' || isPaused || selectedWinner) {
      return
    }

    const sliderTimer = setInterval(() => {
      setCurrentIndex(previous =>
        (previous + 1) % previousWinners.length
      )
    }, 3500)

    return () => clearInterval(sliderTimer)
  }, [activeTab, isPaused, selectedWinner])

  const selectedWinnerCard = previousWinners[currentIndex]

  const handleClaimSubmit = winnerId => {
    setClaimStatuses(previous => ({
      ...previous,
      [winnerId]: 'SUBMITTED'
    }))
  }

  const showPrevious = () => {
    setCurrentIndex(previous =>
      (previous - 1 + previousWinners.length) %
      previousWinners.length
    )
  }

  const showNext = () => {
    setCurrentIndex(previous =>
      (previous + 1) % previousWinners.length
    )
  }

  return (
    <section className={styles.section} id="winners">

      <div className={styles.heading}>
        <h2>Our Lucky Winners</h2>
        <p>
          Celebrating members who won exciting rewards!
        </p>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>

        <button
          className={activeTab === 'latest' ? styles.activeTab : ''}
          onClick={() => {
            setActiveTab('latest')
            setSelectedWinner(null)
          }}
        >
          Latest Winners
        </button>

        <button
          className={activeTab === 'previous' ? styles.activeTab : ''}
          onClick={() => {
            setActiveTab('previous')
            setSelectedWinner(null)
          }}
        >
          Previous Winners
        </button>

      </div>

      {/* Latest Winners */}
      {activeTab === 'latest' && (
        <div className={styles.emptyState}>
          <div>🏆</div>
          <h3>No New Winners Announced Yet!</h3>
          <p>
            Winners will be announced after the active
            giveaways end. Stay tuned!
          </p>
        </div>
      )}

      {/* Previous Winners Slider */}
      {activeTab === 'previous' && (
        <div
          className={styles.slider}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >

          <div className={styles.sliderLabel}>
            <span>🏆 Previous Winner Announcements</span>
            <small>Auto-changing every 3.5 seconds</small>
          </div>

          <div className={styles.sliderContent}>

            <button
              className={styles.arrow}
              onClick={showPrevious}
              aria-label="Previous winner"
            >
              ‹
            </button>

            <div className={styles.winnerContainer}>
              <div
                className={styles.winnerCard}
                key={selectedWinnerCard.id}
              >

                <div className={styles.prizeIcon}>
                  {selectedWinnerCard.emoji}
                </div>

                <span className={styles.winnerBadge}>
                  🎉 Previous Winner
                </span>

                <h3>{selectedWinnerCard.maskedId}</h3>

                <p>Won: {selectedWinnerCard.prize}</p>

                <div className={styles.claimInfo}>
                  <small>Claim Status</small>
                  <strong>
                    {statusLabels[
                      claimStatuses[selectedWinnerCard.id]
                    ]}
                  </strong>
                </div>

                {selectedWinnerCard.userId === currentUserId &&
                  claimStatuses[selectedWinnerCard.id] !== 'EXPIRED' && (
                    <button
                      className={styles.claimButton}
                      onClick={() =>
                        setSelectedWinner(selectedWinnerCard)
                      }
                    >
                      {claimStatuses[selectedWinnerCard.id] === 'NOT_SUBMITTED'
                        ? 'Claim Your Prize'
                        : 'View Claim Status'}
                    </button>
                  )}

                {selectedWinnerCard.userId !== currentUserId && (
                  <p className={styles.privateMessage}>
                    Winner announcement
                  </p>
                )}

              </div>
            </div>

            <button
              className={styles.arrow}
              onClick={showNext}
              aria-label="Next winner"
            >
              ›
            </button>

          </div>

          {/* Slider Indicators */}
          <div className={styles.dots}>
            {previousWinners.map((winner, index) => (
              <button
                key={winner.id}
                className={
                  currentIndex === index ? styles.activeDot : ''
                }
                onClick={() => setCurrentIndex(index)}
                aria-label={`Show winner ${index + 1}`}
              />
            ))}
          </div>

        </div>
      )}

      {/* Claim Modal */}
      {selectedWinner && (
        <PrizeClaimModal
          prizeType={selectedWinner.type}
          claimStatus={claimStatuses[selectedWinner.id]}
          onClaimSubmit={() =>
            handleClaimSubmit(selectedWinner.id)
          }
          onClose={() => setSelectedWinner(null)}
        />
      )}

    </section>
  )
}

export default WinnersSection
