import { useState, useEffect, useRef } from 'react';
import Friends from './pages/Friends'
import YourImpact from './pages/YourImpact';
import SavedVideos from './pages/SavedVideos';
import './App.css'


function App() {
  
  const [page, setPage] = useState('Verification Hub')

  return (
    <div id="app-root" className="app-shell">
      <header className="top-bar">
        <div className="top-bar-left">
          <div className="brand-logo">SecureTok</div>
          <div className="brand-subtitle">Credibility Companion Extension</div>
        </div>

          <input
            id="feed-search"
            className="search-bar"
            type="search"
            placeholder="🔍︎ Search TikTok"
          />
          
        <div className="top-bar-right">
          <span className="streak-pill search-bar" aria-label="Current streak">🔥18 days</span>

          <button type="button" className="icon-btn" aria-label="Notifications">🔔</button>

          <div className="user-profile">
            <span className="user-profile__name">Alex Morgan</span>
            <span className="user-profile__role">Fact-Check Cadet</span>
          </div>
        </div>
      </header>
    
   <main className="page-grid">

        {/* COLUMN 1: Safety Features Sidebar */}
        <aside className="body-top">
          <div className="body-header">Safety Features</div>

          <div className="body-container" id="body-container">
            <div className="body-element" id="nav-verification" onClick={() => setPage('Verification Hub')}>
              <a href="#verification"><span className="nav-icon">🛡️</span>Verification Hub</a>
            </div>
            <div className="body-element" id="nav-impact" onClick={() => setPage('Your Impact')}>
              <a href="#impact"><span className="nav-icon">📊</span>Your Impact</a>
            </div>
            <div className="body-element" id="nav-friends" onClick={() => setPage('Friends')}>
              <a href="#friends"><span className="nav-icon">👥</span>Friends</a>
            </div>
            <div className="body-element" id="nav-saved" onClick={() => setPage('Saved Videos')}>
              <a href="#saved"><span className="nav-icon">🔖</span>Saved Videos</a>
            </div>
          </div>
        </aside>

        {/* COLUMN 2: Shows Verification Hub OR the selected page */}
        {page === 'Verification Hub' && (
          <section className="center-feed" id="center-feed">
            <div className="feed-tabs">
              <button type="button" className="tab" id="tab-following">Following</button>
              <button type="button" className="tab" id="tab-foryou">For You</button>
            </div>

            <div className="feed-content" id="feed-content"></div>
          </section>
        )}

        {page === 'Friends' && <Friends />}
        {page === 'Your Impact' && <YourImpact />}
        {page === 'Saved Videos' && <SavedVideos /> }


        {/* COLUMN 3: Single Streak Card (Empty slots with IDs for backend) */}
        <aside className="right-panel">
          <div className="body-header">Credibility Companion</div>

          <div className="streak-box" id="streak-card">
            <h3 className="streak-count" id="streak-count"></h3>
            <p className="streak-subtitle" id="streak-subtitle"></p>

            <div className="streak-days" id="streak-days">
              <span className="day-dot" id="day-1">1</span>
              <span className="day-dot" id="day-2">2</span>
              <span className="day-dot" id="day-3">3</span>
              <span className="day-dot" id="day-4">4</span>
              <span className="day-dot" id="day-5">5</span>
              <span className="day-dot" id="day-6">6</span>
              <span className="day-dot" id="day-7">7</span>
            </div>

            <button type="button" className="challenge-btn" id="challenge-btn">
              Start Check
            </button>
          </div>
        </aside>

      </main>
      
    </div>
  )
}

export default App