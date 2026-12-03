
import { useEffect, useState } from 'react'
import { useLocation, useParams, Link } from 'react-router-dom'
import { apiRequest } from '../services/api'

const demoGiveaways = {
  'demo-iphone': {
    _id: 'demo-iphone',
    title: 'iPhone Giveaway',
    description: 'Get a chance to win an exciting smartphone prize!',
    prize: { name: 'Premium Smartphone', value: 80000 },
    entryFee: { amount: 10, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'ACTIVE',
    icon: '📱',
    demo: true,
  },
  'demo-headphones': {
    _id: 'demo-headphones',
    title: 'Headphones Giveaway',
    description: 'Enter for a chance to win premium wireless headphones!',
    prize: { name: 'Wireless Headphones', value: 15000 },
    entryFee: { amount: 5, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'ACTIVE',
    icon: '🎧',
    demo: true,
  },
  'demo-smartwatch': {
    _id: 'demo-smartwatch',
    title: 'Smartwatch Giveaway',
    description: 'Discover your next favourite smart device!',
    prize: { name: 'Smartwatch', value: 12000 },
    entryFee: { amount: 8, currency: 'VEs' },
    totalSlots: 100,
    participants: [],
    status: 'UPCOMING',
    icon: '⌚',
    demo: true,
  },
}

function GiveawayDetail() {
  const { id } = useParams()
  const location = useLocation()

  const [giveaway, setGiveaway] = useState(null)
  const [balances, setBalances] = useState({
    VEs: 0,
    SVEs: 0,
    tokens: 0,
  })

  const [timeLeft, setTimeLeft] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [joined, setJoined] = useState(false)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')
  const [pageError, setPageError] = useState('')
  const [previewActive, setPreviewActive] = useState(false)

  const isDemo = Boolean(giveaway?.demo)

  const currency = giveaway?.entryFee?.currency || 'VEs'
  const balanceKey = currency === 'Tokens' ? 'tokens' : currency
  const balance = balances[balanceKey] || 0
  const requiredFee = Number(giveaway?.entryFee?.amount || 0)
  const insufficientAmount = Math.max(0, requiredFee - balance)

  const currentStatus = (() => {
    if (!giveaway) return null

    const status = giveaway.status?.toUpperCase() || 'UPCOMING'

    if (
      status === 'ACTIVE' &&
      giveaway.endDate &&
      new Date(giveaway.endDate).getTime() <= Date.now()
    ) {
      return 'ENDED'
    }

    if (['COMPLETED', 'CANCELLED', 'ENDED'].includes(status)) {
      return 'ENDED'
    }

    if (status === 'DRAFT') return 'UPCOMING'

    return status
  })()

  const participantCount = Array.isArray(giveaway?.participants)
    ? giveaway.participants.length
    : Number(giveaway?.participants || 0)

  const totalSlots = Number(giveaway?.totalSlots || 0)

  const progress =
    totalSlots > 0
      ? Math.min((participantCount / totalSlots) * 100, 100)
      : 0

  const prizeName = giveaway?.prize?.name || giveaway?.title || 'Special Prize'

  // Load giveaway details
  useEffect(() => {
    let cancelled = false

    async function loadGiveaway() {
      setLoading(true)
      setPageError('')
      setGiveaway(null)
      setMessage('')
      setPreviewActive(false)

      try {
        if (id.startsWith('demo-')) {
          const demo =
            location.state?.giveaway ||
            demoGiveaways[id]

          if (!demo) {
            throw new Error('This demo giveaway could not be found.')
          }

          if (!cancelled) {
            setGiveaway({ ...demo, demo: true })
          }

          return
        }

        const data = await apiRequest(`/giveaways/${id}`)

        const giveawayData =
          data.giveaway ||
          data.data?.giveaway ||
          data.data ||
          data

        if (!cancelled) setGiveaway(giveawayData)
      } catch (error) {
        if (!cancelled) {
          setPageError(error.message || 'Unable to load giveaway details.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadGiveaway()

    return () => {
      cancelled = true
    }
  }, [id, location.state])

  // Load wallet and participation information
  useEffect(() => {
    let cancelled = false

    async function loadUserData() {
      const token = localStorage.getItem('veloop_token')

      if (!token || id.startsWith('demo-')) {
        setBalances({ VEs: 0, SVEs: 0, tokens: 0 })
        setJoined(false)
        return
      }

      try {
        const walletData = await apiRequest('/wallet/balance')
        const wallet = walletData.wallet || {}

        if (!cancelled) {
          setBalances({
            VEs: wallet.VEs || 0,
            SVEs: wallet.SVEs || 0,
            tokens: wallet.tokens || 0,
          })
        }
      } catch (error) {
        console.error('Wallet loading error:', error)
      }

      try {
        const participationData = await apiRequest('/participations/my')

        const participationList =
          participationData.participations ||
          participationData.data?.participations ||
          participationData.data ||
          []

        const list = Array.isArray(participationList)
          ? participationList
          : []

        const hasJoined = list.some((item) => {
          const giveawayId =
            typeof item.giveaway === 'object'
              ? item.giveaway?._id
              : item.giveaway || item.giveawayId

          return String(giveawayId) === String(id)
        })

        if (!cancelled) setJoined(hasJoined)
      } catch (error) {
        console.error('Participation loading error:', error)
      }
    }

    loadUserData()

    return () => {
      cancelled = true
    }
  }, [id])

  // Countdown
  useEffect(() => {
    if (!giveaway || currentStatus !== 'ACTIVE' || !giveaway.endDate) {
      setTimeLeft('')
      return
    }

    const updateCountdown = () => {
      const difference =
        new Date(giveaway.endDate).getTime() - Date.now()

      if (!Number.isFinite(difference) || difference <= 0) {
        setTimeLeft('Giveaway Ended')
        return
      }

      const days = Math.floor(difference / 86400000)
      const hours = Math.floor((difference / 3600000) % 24)
      const minutes = Math.floor((difference / 60000) % 60)
      const seconds = Math.floor((difference / 1000) % 60)

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`)
    }

    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)

    return () => clearInterval(timer)
  }, [giveaway, currentStatus])

  // Refresh wallet
  const refreshWallet = async () => {
    const walletData = await apiRequest('/wallet/balance')
    const wallet = walletData.wallet || {}

    setBalances({
      VEs: wallet.VEs || 0,
      SVEs: wallet.SVEs || 0,
      tokens: wallet.tokens || 0,
    })
  }

  // Preview action - no browser popup
  const handlePreview = () => {
    setPreviewActive(true)
    setMessage('')
    setShowModal(false)
  }

  // Handle joining
  const handleJoin = () => {
    setMessage('')

    if (isDemo) {
      handlePreview()
      return
    }

    if (!localStorage.getItem('veloop_token')) {
      setMessageType('warning')
      setMessage('Please sign in before joining this giveaway.')
      return
    }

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
        `You need ${insufficientAmount.toLocaleString('en-IN')} more ${currency} to join.`
      )
      return
    }

    setShowModal(true)
  }

  // Confirm real participation
  const confirmJoin = async () => {
    if (joining || isDemo) return

    if (balance < requiredFee || currentStatus !== 'ACTIVE') {
      setShowModal(false)
      return
    }

    try {
      setJoining(true)
      setMessage('')

      await apiRequest(`/participations/${id}/join`, {
        method: 'POST',
      })

      setJoined(true)
      setShowModal(false)

      try {
        await refreshWallet()
      } catch (error) {
        console.error('Wallet refresh error:', error)
      }

      setMessageType('success')
      setMessage('Congratulations! You have successfully joined the giveaway!')
    } catch (error) {
      setMessageType('danger')
      setMessage(error.message || 'Unable to join the giveaway.')
    } finally {
      setJoining(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary mb-3" role="status" />
        <h5 className="text-secondary">
          Preparing your giveaway experience...
        </h5>
      </div>
    )
  }

  if (pageError || !giveaway) {
    return (
      <div className="container py-5 text-center">
        <div style={{ fontSize: 60 }}>🎁</div>
        <h2 className="fw-bold mt-3">Giveaway Not Found</h2>
        <p className="text-secondary">
          {pageError || 'Sorry, this giveaway does not exist.'}
        </p>
        <Link to="/" className="btn btn-primary rounded-pill px-4">
          Back to Giveaways
        </Link>
      </div>
    )
  }

  const statusColor =
    currentStatus === 'ACTIVE'
      ? { background: '#dcfce7', color: '#15803d' }
      : currentStatus === 'ENDED'
        ? { background: '#f1f5f9', color: '#64748b' }
        : { background: '#fef3c7', color: '#b45309' }

  const prizeIcon =
    giveaway.icon ||
    (prizeName.toLowerCase().includes('phone')
      ? '📱'
      : prizeName.toLowerCase().includes('headphone')
        ? '🎧'
        : prizeName.toLowerCase().includes('watch')
          ? '⌚'
          : '🎁')

  return (
    <main
      style={{
        background: '#f5f8ff',
        minHeight: '100vh',
        padding: '35px 0 70px',
      }}
    >
      <div className="container" style={{ maxWidth: 1100 }}>
        <Link
          to="/"
          className="text-decoration-none fw-semibold d-inline-block mb-4"
          style={{ color: '#2563eb' }}
        >
          ← Back to Giveaways
        </Link>

        {isDemo && (
          <div className="alert alert-warning rounded-3 mb-4">
            <strong>Preview mode:</strong> This is sample giveaway information.
            Joining and wallet transactions are disabled for this preview.
          </div>
        )}

        {/* Hero */}
        <section
          className="bg-white rounded-4 overflow-hidden mb-4"
          style={{
            border: '1px solid #e5eaf3',
            boxShadow: '0 12px 35px rgba(15, 23, 42, 0.06)',
          }}
        >
          <div className="row g-0 align-items-center">
            <div className="col-lg-5 p-4 p-md-5">
              <div
                className="rounded-4 d-flex justify-content-center align-items-center"
                style={{
                  minHeight: 300,
                  background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                  fontSize: 115,
                }}
              >
                {prizeIcon}
              </div>
            </div>

            <div className="col-lg-7 p-4 p-md-5">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={statusColor}
              >
                {currentStatus}
              </span>

              <div
                className="text-uppercase fw-bold mb-2"
                style={{
                  color: '#2563eb',
                  fontSize: 11,
                  letterSpacing: 1.5,
                }}
              >
                VELOOP EXCLUSIVE REWARD
              </div>

              <h1
                className="fw-bold mb-3"
                style={{
                  color: '#172554',
                  fontSize: 'clamp(29px, 4vw, 42px)',
                }}
              >
                {giveaway.title}
              </h1>

              <p className="text-secondary lh-lg mb-4">
                {giveaway.description}
              </p>

              {currentStatus === 'ACTIVE' && giveaway.endDate && (
                <div
                  className="rounded-3 p-3 mb-4"
                  style={{ background: '#eff6ff' }}
                >
                  <div className="small fw-bold text-primary mb-2">
                    ⏳ TIME REMAINING
                  </div>
                  <div className="fs-4 fw-bold" style={{ color: '#172554' }}>
                    {timeLeft || 'Calculating...'}
                  </div>
                </div>
              )}

              {currentStatus === 'UPCOMING' && (
                <div className="alert alert-warning rounded-3">
                  This giveaway has not started yet. Stay tuned!
                </div>
              )}

              {currentStatus === 'ENDED' && (
                <div className="alert alert-secondary rounded-3">
                  This giveaway has ended.
                </div>
              )}

              {/* Top Preview / Join Button */}
              <button
                type="button"
                className="btn btn-primary btn-lg rounded-3 px-4 fw-bold"
                onClick={isDemo ? handlePreview : handleJoin}
                disabled={!isDemo && (joined || currentStatus !== 'ACTIVE')}
                style={{
                  minWidth: 190,
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                {isDemo
                  ? previewActive
                    ? '✓ Preview Active'
                    : 'Preview Only'
                  : joined
                    ? '✓ Already Joined'
                    : currentStatus === 'ENDED'
                      ? 'Giveaway Ended'
                      : currentStatus === 'UPCOMING'
                        ? 'Coming Soon'
                        : 'Join Giveaway →'}
              </button>

              {isDemo && previewActive && (
                <div className="alert alert-info mt-3 mb-0">
                  <strong>Preview activated!</strong> You are viewing this
                  giveaway in preview mode. No payment or participation is
                  required.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Prize summary */}
        <section className="row g-3 mb-4">
          {[
            { label: 'PRIZE', value: prizeName, icon: '🏆' },
            {
              label: 'PRIZE VALUE',
              value: `₹${Number(giveaway.prize?.value || 0).toLocaleString('en-IN')}`,
              icon: '💎',
            },
            {
              label: 'ENTRY FEE',
              value: `${requiredFee.toLocaleString('en-IN')} ${currency}`,
              icon: '🎟️',
            },
            {
              label: 'PARTICIPANTS',
              value: `${participantCount} / ${totalSlots || '—'}`,
              icon: '👥',
            },
          ].map((item) => (
            <div className="col-6 col-lg-3" key={item.label}>
              <div className="bg-white rounded-4 p-3 p-md-4 h-100 border">
                <div className="fs-3 mb-2">{item.icon}</div>
                <div
                  className="small fw-bold mb-2"
                  style={{ color: '#94a3b8', letterSpacing: 0.7 }}
                >
                  {item.label}
                </div>
                <div className="fw-bold" style={{ color: '#172554' }}>
                  {item.value}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Participation progress */}
        <section className="bg-white rounded-4 border p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0" style={{ color: '#172554' }}>
              Giveaway Participation
            </h5>
            <span className="fw-bold text-primary">
              {Math.round(progress)}%
            </span>
          </div>

          <div
            className="progress rounded-pill"
            style={{ height: 11, background: '#e2e8f0' }}
          >
            <div
              className="progress-bar rounded-pill"
              role="progressbar"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #2563eb, #60a5fa)',
              }}
              aria-valuenow={progress}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>

          <div className="d-flex justify-content-between mt-2 small text-secondary">
            <span>{participantCount} participants</span>
            <span>{totalSlots || 'Not specified'} total slots</span>
          </div>
        </section>

        {/* Wallet */}
        <section className="bg-white rounded-4 border p-4 mb-4">
          <h4 className="fw-bold mb-3" style={{ color: '#172554' }}>
            Your Wallet
          </h4>

          {!localStorage.getItem('veloop_token') ? (
            <div className="alert alert-info mb-0">
              Sign in to view your wallet balance and participate in giveaways.
            </div>
          ) : isDemo ? (
            <div className="alert alert-warning mb-0">
              Wallet information is not available in demo preview mode.
            </div>
          ) : (
            <>
              <div className="row g-3">
                {Object.entries(balances).map(([name, amount]) => (
                  <div className="col-md-4" key={name}>
                    <div
                      className="rounded-3 p-3 h-100"
                      style={{ background: '#f8fafc' }}
                    >
                      <div className="small text-secondary mb-2">
                        Available {name}
                      </div>
                      <h4 className="fw-bold text-primary mb-0">
                        {Number(amount).toLocaleString('en-IN')}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="rounded-3 p-3 mt-3"
                style={{ background: '#eff6ff' }}
              >
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">Required entry fee</span>
                  <strong>{requiredFee} {currency}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Your available balance</span>
                  <strong>{balance} {currency}</strong>
                </div>
              </div>

              {currentStatus === 'ACTIVE' && balance < requiredFee && (
                <div className="alert alert-warning mt-3 mb-0">
                  You need {insufficientAmount.toLocaleString('en-IN')} more {currency}
                  {' '}to join this giveaway.
                </div>
              )}
            </>
          )}
        </section>

        {/* How to participate */}
        <section className="bg-white rounded-4 border p-4 mb-4">
          <h4 className="fw-bold mb-4" style={{ color: '#172554' }}>
            How to Participate
          </h4>

          {[
            ['01', 'Sign in to VELOOP', 'Access your registered account.'],
            ['02', 'Check your wallet', `Make sure you have at least ${requiredFee} ${currency}.`],
            ['03', 'Join the giveaway', 'Review the entry fee and confirm your participation.'],
            ['04', 'Wait for the result', 'Check the official winner announcement after the giveaway ends.'],
            ['05', 'Claim your prize', 'Verified winners can follow the prize claim process.'],
          ].map(([number, title, description]) => (
            <div className="d-flex gap-3 mb-4" key={number}>
              <div
                className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 fw-bold text-primary"
                style={{
                  width: 43,
                  height: 43,
                  background: '#dbeafe',
                }}
              >
                {number}
              </div>
              <div>
                <h6 className="fw-bold mb-1">{title}</h6>
                <p className="text-secondary small mb-0">{description}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Rules */}
        <section className="bg-white rounded-4 border p-4 mb-4">
          <h4 className="fw-bold mb-3" style={{ color: '#172554' }}>
            Giveaway Rules & Information
          </h4>

          <div className="accordion" id="giveawayRules">
            {[
              {
                title: 'Eligibility Requirements',
                content:
                  'Participants must have a registered VELOOP account and satisfy the requirements published for this giveaway.',
              },
              {
                title: 'Entry Fee & Participation',
                content:
                  'The required entry fee is deducted by the backend only after a valid participation request is accepted.',
              },
              {
                title: 'Winner Selection',
                content:
                  'Winner selection must follow the official giveaway selection process. The result should be announced after the giveaway closes.',
              },
              {
                title: 'Prize Claim & Verification',
                content:
                  'Selected winners must complete the required verification and claim process before prize delivery.',
              },
            ].map((item, index) => (
              <div className="accordion-item" key={item.title}>
                <h2 className="accordion-header">
                  <button
                    className={`accordion-button ${index !== 0 ? 'collapsed' : ''}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#rule-${index}`}
                  >
                    {item.title}
                  </button>
                </h2>
                <div
                  id={`rule-${index}`}
                  className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                  data-bs-parent="#giveawayRules"
                >
                  <div className="accordion-body text-secondary">
                    {item.content}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Messages */}
        {message && (
          <div className={`alert alert-${messageType} rounded-3`} role="alert">
            {message}
          </div>
        )}

        {/* Bottom CTA */}
        <section
          className="rounded-4 p-4 p-md-5 text-center"
          style={{
            background: 'linear-gradient(135deg, #172554, #2563eb)',
            color: '#ffffff',
          }}
        >
          <div className="fs-1 mb-2">✨</div>
          <h3 className="fw-bold">Ready for Your Next Reward?</h3>
          <p className="mb-4" style={{ color: '#dbeafe' }}>
            Explore exciting giveaways and discover what you could win.
          </p>

          {/* Bottom Preview / Join Button */}
          <button
            type="button"
            className="btn btn-light btn-lg rounded-pill px-5 fw-bold"
            onClick={isDemo ? handlePreview : handleJoin}
            disabled={!isDemo && (joined || currentStatus !== 'ACTIVE')}
            style={{
              cursor: 'pointer',
              pointerEvents: 'auto',
              position: 'relative',
              zIndex: 10,
            }}
          >
            {isDemo
              ? previewActive
                ? '✓ Preview Active'
                : 'Preview Only'
              : joined
                ? 'Already Joined'
                : currentStatus === 'ACTIVE'
                  ? 'Join Giveaway'
                  : currentStatus === 'ENDED'
                    ? 'Giveaway Ended'
                    : 'Coming Soon'}
          </button>
        </section>
      </div>

      {/* Confirmation modal */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ background: 'rgba(15, 23, 42, 0.65)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 overflow-hidden">
              <div className="modal-header border-0 p-4">
                <h5 className="modal-title fw-bold">
                  Confirm Your Entry
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setShowModal(false)}
                  disabled={joining}
                />
              </div>

              <div className="modal-body px-4">
                <p>
                  Are you sure you want to join <strong>{giveaway.title}</strong>?
                </p>

                <div className="rounded-3 p-3" style={{ background: '#f8fafc' }}>
                  <div className="d-flex justify-content-between mb-3">
                    <span className="text-secondary">Entry fee</span>
                    <strong>{requiredFee} {currency}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-3">
                    <span className="text-secondary">Current balance</span>
                    <strong>{balance} {currency}</strong>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <span className="fw-bold">Remaining balance</span>
                    <strong className="text-success">
                      {(balance - requiredFee).toLocaleString('en-IN')} {currency}
                    </strong>
                  </div>
                </div>

                <p className="small text-secondary mt-3 mb-0">
                  Your wallet will only be charged if the server successfully
                  confirms your participation.
                </p>
              </div>

              <div className="modal-footer border-0 p-4">
                <button
                  className="btn btn-outline-secondary rounded-3"
                  onClick={() => setShowModal(false)}
                  disabled={joining}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary rounded-3 px-4 fw-bold"
                  onClick={confirmJoin}
                  disabled={joining}
                >
                  {joining ? 'Processing...' : 'Confirm & Join'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default GiveawayDetail
