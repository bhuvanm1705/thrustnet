import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, MessageCircle, Send, Bookmark, AlertTriangle, ArrowLeft } from 'lucide-react';
import './YouthPOV.css';

export default function YouthPOV() {
  const [showInterceptor, setShowInterceptor] = useState(false);

  const handleAdClick = () => {
    setShowInterceptor(true);
  };

  const closeInterceptor = () => {
    setShowInterceptor(false);
  };

  return (
    <div className="pov-container youth-theme">
      <header className="y-header">
        <Link to="/" className="back-btn" style={{ margin: 0, color: 'white' }}>
          <ArrowLeft size={18} /> Exit
        </Link>
        <div className="y-logo">
          InstaVibes
        </div>
        <ShieldCheck size={24} color="#525252" />
      </header>

      <main className="y-feed">
        {/* Normal Post */}
        <article className="y-post">
          <div className="post-header">
            <div className="poster-avatar">
              <div className="poster-avatar-inner">T</div>
            </div>
            <div className="poster-info">
              <h4>travel_diaries</h4>
              <span>Manali, India</span>
            </div>
          </div>
          <div className="post-image" style={{ background: 'url(https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80) center/cover' }}>
          </div>
          <div className="post-actions">
            <Heart size={24} />
            <MessageCircle size={24} />
            <Send size={24} />
            <div style={{ flex: 1 }}></div>
            <Bookmark size={24} />
          </div>
          <div className="post-caption">
            <strong>travel_diaries</strong> Mountains calling... 🏔️⛷️
          </div>
        </article>

        {/* High-Risk Crypto Ad */}
        <article className="y-post">
          <div className="post-header">
            <div className="poster-avatar" style={{ background: '#3b82f6', padding: 0 }}>
              <div className="poster-avatar-inner" style={{ border: 'none', background: 'transparent' }}>C</div>
            </div>
            <div className="poster-info">
              <h4>crypto_wealth_official</h4>
              <span>Sponsored</span>
            </div>
          </div>
          
          <div className="post-image ad" onClick={handleAdClick}>
            <div className="ad-overlay">
              <h2>Earn ₹10,000<br/>Daily!</h2>
              <div className="cta">Join VIP Group Now</div>
            </div>
          </div>
          
          <div className="post-actions">
            <Heart size={24} />
            <MessageCircle size={24} />
            <Send size={24} />
            <div style={{ flex: 1 }}></div>
            <Bookmark size={24} />
          </div>
          <div className="post-caption">
            <strong>crypto_wealth_official</strong> This one hidden trick made me a millionaire in 3 weeks. 🚀 Link in Bio! #crypto #wealth #investing
          </div>
        </article>
      </main>

      {/* The Reality Check Interceptor */}
      {showInterceptor && (
        <div className="interceptor-overlay">
          <div className="interceptor-modal">
            <div className="intercept-icon">
              <AlertTriangle size={36} />
            </div>
            
            <h2 style={{ fontSize: '1.6rem', marginBottom: '0.5rem', color: 'white' }}>Reality Check</h2>
            <p style={{ color: '#a1a1aa', lineHeight: 1.5, fontSize: '0.95rem' }}>
              TrustNet paused this action. This ad matches the exact structure of a known <b>Ponzi Scheme</b> that stole ₹5 crore last month.
            </p>

            <div className="educational-graphic">
              <h4>Why This is High Risk</h4>
              <div className="ponzi-structure">
                <div className="ponzi-tier" style={{ width: '60%', background: 'rgba(239,68,68,0.4)', color: 'white' }}>Promises "Guaranteed" Returns</div>
                <div className="ponzi-tier" style={{ width: '80%' }}>Urges you to join "VIP Telegram"</div>
                <div className="ponzi-tier" style={{ width: '100%' }}>Requires upfront deposit</div>
              </div>
            </div>

            <div className="interceptor-actions">
              <button className="btn-safe" onClick={closeInterceptor}>
                Go Back to Safety
              </button>
              <button className="btn-proceed" onClick={closeInterceptor}>
                Proceed Anyway (Not Recommended)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
