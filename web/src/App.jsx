import { useState, useEffect } from 'react';
import Friends from './pages/Friends'
import YourImpact from './pages/YourImpact';
import SavedVideos from './pages/SavedVideos';
import './App.css'

export const verdict_themes = {
  'Verified Legitimate': {
    cssClass: 'theme-legitimate',
    shieldSymbol: '✓',
    pillText: '● Verified Legitimate',
  },
  'Potentially Misleading': {
    cssClass: 'theme-misleading',
    shieldSymbol: '!',
    pillText: '● Potentially Misleading',
  },
  'Purely Fake': {
    cssClass: 'theme-fake',
    shieldSymbol: '✕',
    pillText: '● Purely Fake / Fabricated',
  },
  'Unidentified': {
    cssClass: 'theme-unidentified',
    shieldSymbol: '?',
    pillText: '● Status: Unknown',
  },
};

const claim_themes = {
  Supported: { cssClass: 'supported', icon: '✓' },
  Misleading: { cssClass: 'misleading', icon: '⚠' },
  Unverified: { cssClass: 'unverified', icon: '?' },
};


function App() {
  
  const [page, setPage] = useState('Verification Hub')
  const [tiktokURL, setTiktokURL] = useState('');
  const [mp4Url, setMp4Url] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [videoAnalysis, setVideoAnalysis] = useState(null);


  useEffect(() => {
    const savedId = localStorage.getItem('lastAnalysisId');
    if (!savedId) return;

    const loadSavedAnalysis = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/analyses/${savedId}`);
        if (!res.ok) return;
        const data = await res.json();

        if (data.mp4Url) setMp4Url(data.mp4Url);
        if (data.analysis) setVideoAnalysis(data.analysis);
        if (data.videoUrl) setTiktokURL(data.videoUrl);
      } catch (err) {
        console.error('Failed to restore analysis:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedAnalysis();
  }, []);


  const handleAnalyze = async () => {
    if (!tiktokURL.trim()) return;

    setIsLoading(true);
    setMp4Url('');
    try {
        const response = await fetch("http://localhost:5000/api/convert", {
          method: 'POST',
          headers: { 'Content-type': 'application/json'},
          body: JSON.stringify({ tiktokURL })
        });

        const data = await response.json();

        if (data.analysisId) {
          localStorage.setItem('lastAnalysisId', String(data.analysisId));
        }

        console.log('Backend replied with:', data);

        if (data.mp4Url) setMp4Url(data.mp4Url);
        if (data.analysis) setVideoAnalysis(data.analysis);

      } catch (error) {
        console.error(`Failed to fetch video: ${error}`);
      } finally {
        setIsLoading(false);
      }
    };
  
  const analysisHeader = verdict_themes[`${videoAnalysis?.overall_status}`];

  const navItems = [
    { id: 'nav-verification', label: 'Verification Hub', href: '#verification', icon: '🛡️' },
    { id: 'nav-impact', label: 'Your Impact', href: '#impact', icon: '📊' },
    { id: 'nav-friends', label: 'Friends', href: '#friends', icon: '👥' },
    { id: 'nav-saved', label: 'Saved Videos', href: '#saved', icon: '🔖' },
  ];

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
            {navItems.map((item) => (
              <div
                key={item.id}
                id={item.id}
                className={`body-element ${page === item.label ? 'active' : ''}`}
                onClick={() => setPage(item.label)}
              >
                <a href={item.href}>
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </a>
              </div>
            ))}
          </div>
        </aside>

        {/* COLUMN 2: Shows Verification Hub OR the selected page */}
        {page === 'Verification Hub' && (
          <section className="center-feed" id="center-feed">
            {/* 1. Top URL Input Bar */}
            <div className="URL-tiktok-section">
              <span className="link-icon">🔗</span>
             <input
                className="tiktok-link"
                id="tiktok-link-input"
                type="url"
                value={tiktokURL}
                onChange={(e) => setTiktokURL(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isLoading) {
                    handleAnalyze();
                  }
                }}
                placeholder="Paste TikTok video link..."
              />
              <button className="tiktok-link-analyze" id="tiktok-url-analyze" onClick={handleAnalyze} disabled={isLoading}>
                <span className="analyze-icon">▶</span>
                <span>Analyze</span>
              </button>
            </div>

            {/* 2. Middle 2-Column Grid */}
            <div className="analysis-grid">
              
              {/* Left: TikTok Video Card */}
              <div className="video-card"> 
                {isLoading ? (
                <div className="video-loading">
                  <div className="spinner"></div>
                  <p>Fetching TikTok video...</p>
                </div> 
                ) : mp4Url ? (
                <video
                  key={mp4Url}
                  className="tiktok-video-player"
                  src={mp4Url || undefined}
                  controls
                  autoPlay
                  muted
                /> 
                ) : (
                <div className="video-placeholder">
                  <span className="placeholder-icon">🎬</span>
                  <p>Please place a URL or export from the extension</p>
                </div>
                )}
              </div>

              {/* Right: Analysis Stack */}
              <div className="results-column">
                
                {/* Dark Green Alert Card */}
                {!isLoading && videoAnalysis ? (
                <div className={`alert-card ${analysisHeader.cssClass}`}>
                  <div className="alert-shield">{analysisHeader.shieldSymbol}</div>

                  <div className="alert-content">
                    <span className="status-pill">{analysisHeader.pillText}</span>
                    <h2>{videoAnalysis?.headline ?? 'This video may contain misleading information.'}</h2>
                    <p>
                      {videoAnalysis?.subheadline ??
                        'Some claims are not supported by credible sources or lack important context.'}
                    </p>
                    <button className="btn-full-analysis">
                      View Full Analysis →
                    </button>
                  </div>
                </div>
                ) : (
                <div className="alert-card-default">
                  <div className="alert-shield">{isLoading ? '…' : '?'}</div>
                  <div className="alert-content">
                    <span className="status-pill">
                      {isLoading ? 'Analyzing...' : 'Status: Unknown'}
                    </span>
                    <h2>
                      {isLoading ? 'Checking this TikTok video...' : 'No video analyzed yet.'}
                    </h2>
                    <p>
                      {isLoading
                        ? 'Pulling claims, sources, and AI feedback.'
                        : 'Paste a TikTok link and click Analyze to see the verdict.'}
                    </p>
                  </div>
                </div>
              )}

            {/* Claim Breakdown Card */}
            <div className="card claim-card">
              <div className="card-header">
                <h3>Claim Breakdown</h3>
                <button className="text-link">View Details →</button>
              </div>

              <div className="claim-list">
                {isLoading ? (
                  <div className="claim-item">
                    <span className="claim-icon unverified">…</span>
                    <span className="claim-text">Analyzing claims...</span>
                  </div>
                ) : videoAnalysis?.claims?.length > 0 ? (
                  videoAnalysis.claims.map((claim, index) => {
                    const theme = claim_themes[claim.verdict] || claim_themes.Unverified;

                    return (
                      <div className="claim-item" key={claim.display_order ?? index}>
                        <span className={`claim-icon ${theme.cssClass}`}>{theme.icon}</span>
                        <span className="claim-text">
                          Claim: "{claim.claim_text}"
                        </span>
                        <span className={`badge ${theme.cssClass}`}>{claim.verdict}</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="claim-item">
                    <span className="claim-icon unverified">?</span>
                    <span className="claim-text">
                      No claims to display yet. Paste a TikTok link to start.
                    </span>
                  </div>
                )}
              </div>
            </div>
                          

              {/* Bottom 2-Column Cards: Sources & AI Feedback */}
              <div className="bottom-cards-grid">
                <div className="card">
                <div className="card-header">
                  <h3>🔗 Linked Sources</h3>
                  <button className="text-link">View Sources →</button>
                </div>

                <div className="sources-scroll">
                  {!isLoading && videoAnalysis?.sources?.length > 0 ? (
                    videoAnalysis.sources.map((source, index) => (
                      <div className="source-preview" key={index}>
                        <div className="source-thumb" />
                        <div className="source-info">
                          <strong>{source.publisher_name}</strong>
                          <p>{source.summary_snippet}</p>
                          <span>{source.published_date}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="ai-text">
                      {isLoading ? 'Finding sources...' : 'No sources to show yet.'}
                    </p>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>✦ AI Feedback</h3>
                </div>
                <div className="ai-scroll">
                  <p className="ai-text">
                    {isLoading
                      ? 'Generating feedback...'
                      : videoAnalysis?.ai_feedback || 'Run an analysis to see AI feedback.'}
                  </p>
                </div>
              </div>
              </div>

            </div>
          </div>

            {/* 3. Bottom Critical Thinking Banner */}
            <div className="critical-banner">
              <div className="banner-left">
                <span className="warning-box">⚠</span>
                <div>
                  <strong>Keep critical thinking.</strong>
                  <p>
                    Always verify information from multiple trusted sources
                    before sharing.
                  </p>
                </div>
              </div>
              <button className="text-link">Learn more →</button>
            </div>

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