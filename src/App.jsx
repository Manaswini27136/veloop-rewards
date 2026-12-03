
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import GiveawayStats from './components/GiveawayStats'
import FeaturedGiveaways from './components/FeaturedGiveaways'
import GiveawayDetail from './pages/GiveawayDetail'
import HowToParticipate from './components/HowToParticipate'
import WinnersSection from './components/WinnersSection'
import FAQ from './components/FAQ'
import TrustSection from './components/TrustSection'
import Countdown from './components/Countdown'
import Footer from './components/Footer'
import GiveawayRules from './components/GiveawayRules'
import ParticipationHistory from './pages/ParticipationHistory'
import './App.css'

function Home() {
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId)

    if (section) {
      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }
  }

  return (
    <>
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <h1>WELCOME TO VELOOP REWARDS</h1>
        <h2>Your Chance to Win Amazing Rewards!</h2>
        <p>
          Participate in exciting giveaways and win exclusive prizes.
        </p>

        <button
          type="button"
          onClick={() => scrollToSection('giveaways')}
          style={{
            display: 'inline-block',
            padding: '14px 28px',
            backgroundColor: '#ff6b35',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            position: 'relative',
            zIndex: 10
          }}
        >
          Explore Giveaways
        </button>
      </section>

      {/* GIVEAWAY STATISTICS */}
      <section id="stats">
        <GiveawayStats />
      </section>

      {/* GIVEAWAY SECTION */}
      <section id="giveaways">
        <FeaturedGiveaways />
      </section>

      {/* HOW TO PARTICIPATE */}
      <section id="how-it-works">
        <HowToParticipate />
      </section>

      {/* WINNERS SECTION */}
      <section id="winners">
        <WinnersSection />
      </section>

      {/* FAQ SECTION */}
      <section id="faq">
        <FAQ />
      </section>

      {/* TRUST SECTION */}
      <section id="trust">
        <TrustSection />
      </section>

      {/* COUNTDOWN SECTION */}
      <section id="countdown">
        <Countdown />
      </section>

      {/* GIVEAWAY RULES */}
      <section id="rules">
        <GiveawayRules />
      </section>

      {/* FOOTER */}
      <Footer />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/giveaway/:id" element={<GiveawayDetail />} />
        <Route
          path="/my-participations"
          element={<ParticipationHistory />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
