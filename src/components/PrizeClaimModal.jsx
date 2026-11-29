
import { useState } from 'react'
import styles from './PrizeClaimModal.module.css'

function PrizeClaimModal({
  prizeType = 'PHYSICAL',
  onClose,
  claimStatus = 'NOT_SUBMITTED',
  onClaimSubmit
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    email: ''
  })

  const [status, setStatus] = useState(claimStatus)

  const isPhysical = prizeType === 'PHYSICAL'
  const isGiftCard = prizeType === 'GIFT_CARD'

  const statusLabels = {
    NOT_SUBMITTED: 'Not Submitted',
    SUBMITTED: 'Submitted',
    PROCESSING: 'Processing',
    COMPLETED: 'Completed',
    EXPIRED: 'Expired'
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    setStatus('SUBMITTED')

    if (onClaimSubmit) {
      onClaimSubmit(formData)
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close claim form"
        >
          ×
        </button>

        <h2>🎁 Claim Your Prize</h2>

        <p>
          Please provide the required details to receive your reward.
        </p>

        <div className="mb-3">
          <strong>Claim Status: </strong>
          <span>{statusLabels[status] || 'Not Submitted'}</span>
        </div>

        {status === 'NOT_SUBMITTED' && (
          <form onSubmit={handleSubmit}>

            {isPhysical && (
              <>
                <input
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <input
                  name="phone"
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  title="Enter a valid 10-digit phone number"
                  required
                />

                <textarea
                  name="address"
                  placeholder="Complete Delivery Address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />

                <input
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />

                <input
                  name="state"
                  placeholder="State"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />

                <input
                  name="pinCode"
                  placeholder="PIN Code"
                  value={formData.pinCode}
                  onChange={handleChange}
                  pattern="[0-9]{6}"
                  title="Enter a valid 6-digit PIN code"
                  required
                />
              </>
            )}

            {isGiftCard && (
              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            )}

            {!isPhysical && !isGiftCard && (
              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            )}

            <button type="submit">
              Submit Claim
            </button>

          </form>
        )}

        {status === 'SUBMITTED' && (
          <div className={styles.success}>
            <h3>✓ Claim Submitted</h3>
            <p>Your claim has been received successfully.</p>
            <p>Our team will review your details.</p>
          </div>
        )}

        {status === 'PROCESSING' && (
          <div className={styles.success}>
            <h3>Claim Processing</h3>
            <p>Your prize claim is currently being processed.</p>
          </div>
        )}

        {status === 'COMPLETED' && (
          <div className={styles.success}>
            <h3>🎉 Claim Completed!</h3>
            <p>Your prize claim has been completed.</p>
          </div>
        )}

        {status === 'EXPIRED' && (
          <div className={styles.success}>
            <h3>Claim Expired</h3>
            <p>The claim period for this prize has expired.</p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className={styles.closeButton}
        >
          Close
        </button>

      </div>
    </div>
  )
}

export default PrizeClaimModal
