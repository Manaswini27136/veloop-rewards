
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { giveaways, mockBalances } from '../data/giveawayData'

function GiveawayDetail() {
  const { id } = useParams()

  const giveaway = giveaways.find(
    item => String(item.id) === String(id)
  )

  const [balances, setBalances] = useState({ ...mockBalances })
  const [timeLeft, setTimeLeft] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [joined, setJoined] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')

  const currency = giveaway?.currency || 'VEs'
  const balance = balances[currency] || 0
  const requiredFee = giveaway?.fee || 0
  const insufficientAmount = Math.max(0, requiredFee - balance)

  const currentStatus = (() => {
    if (!giveaway) return null

    if (
      giveaway.status === 'ACTIVE' &&
      new Date(giveaway.endDate).getTime() <= Date.now()
    ) {
      return 'ENDED'
    }

    return giveaway.status
  })()

  // Countdown timer
  useEffect(() => {
    if (!giveaway || currentStatus !== 'ACTIVE') return

    const updateCountdown = () => {
      const difference =
        new Date(giveaway.endDate).getTime() - Date.now()

      if (difference <= 0) {
        setTimeLeft('Giveaway Ended')
        return
      }

      const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
      )

      const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
      )

      const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
      )

      const seconds = Math.floor(
        (difference / 1000) % 60
      )

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`)
    }

    updateCountdown()

    const timer = setInterval(updateCountdown, 1000)

    return () => clearInterval(timer)
  }, [giveaway, currentStatus])

  if (!giveaway) {
    return (
      <div className="container py-5 text-center">
        <h2>Giveaway Not Found</h2>
        <p className="text-secondary">
          Sorry, this giveaway does not exist.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    )
  }

  const statusClass =
    currentStatus === 'ACTIVE'
      ? 'bg-success'
      : currentStatus === 'ENDED'
      ? 'bg-secondary'
      : 'bg-warning text-dark'

  const handleJoin = () => {
    setMessage('')

    if (joined) {
      setMessageType('info')
      setMessage('You have already joined this giveaway.')
      return
    }

    if (currentStatus !== 'ACTIVE') {
      setMessageType('warning')
      setMessage('This giveaway is not currently active.')
      return
    }

    if (balance < requiredFee) {
      setMessageType('danger')
      setMessage(
        `Insufficient ${currency}! You need ${insufficientAmount.toLocaleString('en-IN')} more ${currency} to join.`
      )
      return
    }

    setShowModal(true)
  }

  const confirmJoin = () => {
    if (balance < requiredFee || currentStatus !== 'ACTIVE') {
      setShowModal(false)
      return
    }

    setBalances(previous => ({
      ...previous,
      [currency]: previous[currency] - requiredFee
    }))

    setJoined(true)
    setShowModal(false)
    setMessageType('success')
    setMessage(
      'Congratulations! You have successfully joined the giveaway!'
    )
  }

  return (
    <div className="container py-5">

      <Link to="/" className="btn btn-outline-primary mb-4">
        ← Back to Giveaways
      </Link>

      <div className="card shadow-sm border-0 rounded-4 p-3 p-md-4">

        {/* Giveaway Header */}
        <div className="text-center py-3">

          <div
            className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-4"
            style={{
              width: '150px',
              height: '150px',
              background: '#eff6ff',
              fontSize: '85px'
            }}
          >
            {giveaway.image}
          </div>

          <span className={`badge ${statusClass} px-3 py-2`}>
            {currentStatus}
          </span>

          <h1 className="fw-bold mt-3">
            {giveaway.name}
          </h1>

          <p className="text-secondary">
            {giveaway.description}
          </p>

          {currentStatus === 'ACTIVE' && (
            <div className="alert alert-primary mt-4">
              <h5 className="fw-bold">⏳ Time Remaining</h5>
              <h3 className="mb-0">{timeLeft || 'Calculating...'}</h3>
            </div>
          )}

          {currentStatus === 'UPCOMING' && (
            <div className="alert alert-warning mt-4">
              This giveaway has not started yet. Stay tuned!
            </div>
          )}

          {currentStatus === 'ENDED' && (
            <div className="alert alert-secondary mt-4">
              This giveaway has ended. Check the previous winners
              section for winner announcements.
            </div>
          )}

        </div>

        <hr />

        {/* Prize Information */}
        <h3 className="fw-bold mb-3">Prize Information</h3>

        <div className="row g-3 mb-3">

          <div className="col-md-6">
            <div className="bg-light rounded-3 p-3 h-100">
              <small className="text-secondary">Prize</small>
              <h5 className="fw-bold mb-0">{giveaway.name}</h5>
            </div>
          </div>

          <div className="col-md-6">
            <div className="bg-light rounded-3 p-3 h-100">
              <small className="text-secondary">Prize Type</small>
              <h5 className="fw-bold mb-0">
                {giveaway.type.replace('_', ' ')}
              </h5>
            </div>
          </div>

          <div className="col-md-6">
            <div className="bg-light rounded-3 p-3 h-100">
              <small className="text-secondary">Entry Requirement</small>
              <h5 className="fw-bold text-primary mb-0">
                {requiredFee.toLocaleString('en-IN')} {currency}
              </h5>
            </div>
          </div>

          <div className="col-md-6">
            <div className="bg-light rounded-3 p-3 h-100">
              <small className="text-secondary">Participants</small>
              <h5 className="fw-bold mb-0">
                {giveaway.participants.toLocaleString('en-IN')}
              </h5>
            </div>
          </div>

        </div>

        <hr />

        {/* Account Balance */}
        <h3 className="fw-bold mb-3">Your Account Balance</h3>

        <div className="row g-3 mb-3">

          {Object.entries(balances).map(([name, amount]) => (
            <div className="col-md-4" key={name}>
              <div className="border rounded-3 p-3 h-100">
                <small className="text-secondary">
                  Available {name}
                </small>
                <h4 className="fw-bold text-primary mb-0">
                  {amount.toLocaleString('en-IN')}
                </h4>
              </div>
            </div>
          ))}

        </div>

        <div className="alert alert-light border">
          <strong>Required for this giveaway:</strong>{' '}
          {requiredFee.toLocaleString('en-IN')} {currency}
          <br />
          <strong>Your available balance:</strong>{' '}
          {balance.toLocaleString('en-IN')} {currency}
        </div>

        {/* Insufficient Balance */}
        {balance < requiredFee && currentStatus === 'ACTIVE' && (
          <div className="alert alert-warning">
            <h5 className="fw-bold">Insufficient Balance</h5>

            <p>
              You need{' '}
              <strong>
                {insufficientAmount.toLocaleString('en-IN')} {currency}
              </strong>{' '}
              more to participate.
            </p>

            <Link to="/#how-it-works" className="btn btn-outline-primary">
              Earn More {currency}
            </Link>
          </div>
        )}

        <hr />

        {/* Participation Steps */}
        <h3 className="fw-bold mb-3">How to Participate</h3>

        <ol className="lh-lg">
          <li>Check your available {currency} balance.</li>
          <li>Make sure you have the required entry amount.</li>
          <li>Click the Join Giveaway button.</li>
          <li>Review and confirm your entry fee.</li>
          <li>Your entry fee will be deducted from your balance.</li>
        </ol>

        <hr />

        
        {/* Eligibility */}
        <h3 className="fw-bold mb-3">Eligibility</h3>

        <p>
          All registered VELOOP members can participate, subject
          to the giveaway requirements and applicable terms.
        </p>

        <hr />

        {/* Participation Timeline */}
        <h3 className="fw-bold mb-3">How This Giveaway Works</h3>

        <div className="border rounded-3 p-3 mb-4">
          {[
            ['01', 'Check Eligibility', 'Make sure your account meets the participation requirements.'],
            ['02', 'Verify Balance', `Maintain at least ${requiredFee.toLocaleString('en-IN')} ${currency} in your account.`],
            ['03', 'Join Giveaway', 'Review the entry fee and confirm your participation.'],
            ['04', 'Winner Announcement', 'Winners will be announced after the giveaway ends.'],
            ['05', 'Claim Your Prize', 'The selected winner can submit the required claim information.']
          ].map(([number, title, description]) => (
            <div className="d-flex gap-3 mb-3" key={number}>
              <div
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38, fontWeight: 700 }}
              >
                {number}
              </div>
              <div>
                <h6 className="fw-bold mb-1">{title}</h6>
                <p className="text-secondary mb-0">{description}</p>
              </div>
            </div>
          ))}
        </div>

        <hr />

        {/* Important Information */}
        <h3 className="fw-bold mb-3">Important Information</h3>

        <details className="border rounded-3 p-3 mb-3">
          <summary className="fw-bold" style={{ cursor: 'pointer' }}>
            Giveaway Rules and Requirements
          </summary>
          <div className="pt-3 text-secondary">
            <ul>
              <li>Participants must have a registered VELOOP account.</li>
              <li>The required entry balance must be available before joining.</li>
              <li>Each entry is subject to the applicable giveaway rules.</li>
              <li>Participation is available only while the giveaway is active.</li>
            </ul>
          </div>
        </details>

        <details className="border rounded-3 p-3 mb-3">
          <summary className="fw-bold" style={{ cursor: 'pointer' }}>
            Winner Selection and Announcement
          </summary>
          <div className="pt-3 text-secondary">
            <p>
              Winners will be selected after the giveaway closes,
              according to the applicable selection process.
            </p>
            <p>
              Winner announcements will be displayed in the
              previous winners section when officially available.
            </p>
          </div>
        </details>

        <details className="border rounded-3 p-3 mb-3">
          <summary className="fw-bold" style={{ cursor: 'pointer' }}>
            Prize Delivery and Claim Conditions
          </summary>
          <div className="pt-3 text-secondary">
            <ul>
              <li>Only verified winners can submit a prize claim.</li>
              <li>Physical prizes require valid delivery information.</li>
              <li>Gift card rewards require a valid email address.</li>
              <li>Claims are subject to the applicable claim deadline.</li>
            </ul>
          </div>
        </details>

        <hr />

        {/* Terms and Conditions */}
        <h3 className="fw-bold mb-3">Terms and Conditions</h3>

        <div className="bg-light rounded-3 p-3">
          <ol className="text-secondary mb-0">
            <li className="mb-2">
              Participants must follow the published giveaway requirements.
            </li>
            <li className="mb-2">
              The required entry fee is deducted after confirmation.
            </li>
            <li className="mb-2">
              Participation cannot be confirmed for inactive or ended giveaways.
            </li>
            <li className="mb-2">
              Winner announcements and prize claims are subject to verification.
            </li>
            <li>
              Any additional conditions must be published by VELOOP
              before the giveaway begins.
            </li>
          </ol>
        </div>


        {/* Join Button */}
        <button
          className="btn btn-primary btn-lg mt-3 w-100"
          onClick={handleJoin}
          disabled={joined || currentStatus !== 'ACTIVE'}
        >
          {joined
            ? '✓ Already Joined'
            : currentStatus === 'ENDED'
            ? 'Giveaway Ended'
            : currentStatus === 'UPCOMING'
            ? 'Coming Soon'
            : 'Join Giveaway'}
        </button>

      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Confirm Your Entry
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <div className="modal-body">

                <p>
                  Are you sure you want to join{' '}
                  <strong>{giveaway.name}</strong>?
                </p>

                <div className="bg-light rounded-3 p-3">
                  <p className="mb-2">
                    Entry Fee:
                    <strong className="float-end">
                      {requiredFee.toLocaleString('en-IN')} {currency}
                    </strong>
                  </p>

                  <p className="mb-2">
                    Current Balance:
                    <strong className="float-end">
                      {balance.toLocaleString('en-IN')} {currency}
                    </strong>
                  </p>

                  <hr />

                  <p className="mb-0">
                    Remaining Balance:
                    <strong className="float-end text-success">
                      {(balance - requiredFee).toLocaleString('en-IN')} {currency}
                    </strong>
                  </p>
                </div>

              </div>

              <div className="modal-footer">

                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-primary"
                  onClick={confirmJoin}
                >
                  Confirm & Join
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default GiveawayDetail
