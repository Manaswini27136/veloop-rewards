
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
import './App.css'

function Home() {
  return (
    <>
      <Navbar />

      <section className="hero-section">
        <h1>WELCOME TO VELOOP REWARDS</h1>
        <h2>Your Chance to Win Amazing Rewards!</h2>
        <p>
          Participate in exciting giveaways and win exclusive prizes.
        </p>
        <button className="explore-btn">
          Explore Giveaways
        </button>
      </section>

      <GiveawayStats />
      <FeaturedGiveaways />
      <HowToParticipate />
      <WinnersSection />
      <FAQ/>
      <TrustSection/>
      <Countdown />
      <GiveawayRules />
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
      </Routes>
    </BrowserRouter>
  )
}

export default App
