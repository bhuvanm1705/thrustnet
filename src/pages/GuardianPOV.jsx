import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, PhoneCall, AlertTriangle, ArrowLeft, Plus, CheckCircle2, User, Activity } from 'lucide-react';
import './GuardianPOV.css';

export default function GuardianPOV({ sharedState, setSharedState, isDualView }) {
  const [localAlert, setLocalAlert] = useState(null); // Used only if not in dual view

  // Decide whether to show scam alert modal
  const isGlobalScam = isDualView && sharedState?.status === 'scam';
  const isGlobalPanic = isDualView && sharedState?.status === 'panic';
  const isActiveAlert = localAlert === 'tx' || localAlert === 'call' || isGlobalScam || isGlobalPanic;

  const triggerCallAlert = () => {
    setLocalAlert('call');
  };

  const closeAlert = () => {
    setLocalAlert(null);
  };

  const joinConference = () => {
    if (isDualView) {
      setSharedState(s => ({ ...s, status: 'guardian_joined' }));
    } else {
      closeAlert();
      alert("Simulated: Joined Call & Blocked Scammer!");
    }
  };

  const disconnectScammer = () => {
    if (isDualView) {
      setSharedState(s => ({ ...s, status: 'safe_call' }));
    }
  };

  const endCall = () => {
    if (isDualView) {
      setSharedState(s => ({ ...s, status: 'idle', transcript: '', analysisResult: null }));
    }
  };

  const resolvePanic = () => {
    if (isDualView) {
      setSharedState(s => ({ ...s, status: 'idle' }));
    }
  };

  const dadStatus = (isDualView && (sharedState?.status === 'scam' || sharedState?.status === 'listening' || sharedState?.status === 'analyzing' || sharedState?.status === 'panic')) ? 'alert' : 'secure';

  return (
    <div className="pov-container guardian-theme">
      {!isDualView && (
        <Link to="/" className="back-btn">
          <ArrowLeft size={18} /> Back to Directory
        </Link>
      )}

      <header className="g-header">
        <div className="g-logo">
          <ShieldCheck size={32} color="#3b82f6" />
          <h1>TrustNet Copilot</h1>
        </div>
        <div className="g-profile">
          <span className="text-secondary">Junior</span>
          <div className="avatar">J</div>
        </div>
      </header>

      <main className="g-dashboard" style={{ gridTemplateColumns: isDualView ? '1fr' : '3fr 1fr' }}>
        <section className="g-main-section animate-fade-in">
          <h2><Activity size={24} /> Monitored Family Members</h2>
          
          <div className="family-list">
            <div className="family-card">
              <div className="f-info">
                <div className="f-avatar">👨‍🦳</div>
                <div className="f-details">
                  <h3>Dad</h3>
                  {dadStatus === 'secure' ? (
                    <span className="f-status secure">
                      <CheckCircle2 size={14} /> System Secure
                    </span>
                  ) : (
                    <span className="f-status danger">
                      <AlertTriangle size={14} /> Threat Detected
                    </span>
                  )}
                </div>
              </div>
              <button className="btn-secondary">View Activity</button>
            </div>

            <button className="family-card" style={{ justifyContent: 'center', borderStyle: 'dashed', background: 'transparent' }}>
              <div className="f-info">
                <Plus size={24} color="var(--text-secondary)" />
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Add Family Member</span>
              </div>
            </button>
          </div>
        </section>

        {!isDualView && (
          <aside className="g-sidebar animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="simulation-controls glass-panel">
              <h3>Simulation Panel</h3>
              <div className="sim-buttons">
                <button className="btn-secondary" onClick={triggerCallAlert}>
                  Trigger Scam Call
                </button>
              </div>
            </div>
          </aside>
        )}
      </main>

      {/* OVERRAYS FOR ALERTS */}
      {isActiveAlert && (
        <div className="overlay-backdrop">
          {(localAlert === 'call' || isGlobalScam) && (
            <div className="alert-modal critical">
              <div className="alert-header">
                <div className="alert-icon">
                  <PhoneCall size={28} />
                </div>
                <div>
                  <h2 style={{ color: 'var(--accent-red)' }}>URGENT: Scam Call Detected</h2>
                  <p>Suspicious voice patterns and keywords detected on Dad's phone.</p>
                </div>
              </div>

              <div className="call-details">
                <div className="detail-row">
                  <span className="detail-label">Caller ID</span>
                  <span className="detail-value">Unknown Number (+91 98*** ****)</span>
                </div>
                <div className="detail-row" style={{ flexDirection: 'column', alignItems: 'flex-start', marginTop: '1rem' }}>
                  <span className="detail-label" style={{ marginBottom: '8px' }}>Gemini 2.5 Intent Analysis</span>
                  <span className="detail-value" style={{ color: '#fbbf24', fontSize: '0.9rem', lineHeight: 1.5, textAlign: 'left' }}>
                    {isDualView && sharedState?.analysisResult?.intentAnalysis 
                       ? `"${sharedState.analysisResult.intentAnalysis}"` 
                       : '"This is a classic social engineering scam aiming to manipulate the victim."'}
                  </span>
                </div>
                <div className="detail-row" style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                  <span className="detail-label">AI Confidence</span>
                  <span className="detail-value highlight">98% Match (Scam)</span>
                </div>
              </div>

              <div className="alert-actions">
                <button className="btn-primary" onClick={joinConference} style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}>
                  <PhoneCall size={20} /> Join Call & Intercept
                </button>
              </div>
            </div>
          )}

          {isGlobalPanic && (
            <div className="alert-modal critical" style={{ animation: 'pulse 1s infinite' }}>
              <div className="alert-header">
                <div className="alert-icon" style={{ background: '#b91c1c', color: 'white' }}>
                  <AlertTriangle size={32} />
                </div>
                <div>
                  <h2 style={{ color: '#ef4444', fontSize: '1.8rem' }}>EMERGENCY PANIC ALERT</h2>
                  <p>Dad triggered the PANIC BUTTON.</p>
                </div>
              </div>
              <div className="call-details" style={{ border: '2px solid rgba(239, 68, 68, 0.4)' }}>
                <p style={{ color: '#fca5a5', lineHeight: 1.5, fontSize: '1.1rem' }}>
                  Dad is feeling overwhelmed or threatened. Please join the line immediately or dispatch emergency contacts.
                </p>
              </div>
              <div className="alert-actions">
                <button className="btn-success" onClick={resolvePanic} style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}>
                  Acknowledge & Mark Safe
                </button>
              </div>
            </div>
          )}

          {/* Conference Mode on Guardian Side */}
          {isDualView && (sharedState?.status === 'guardian_joined' || sharedState?.status === 'safe_call') && (
            <div className="conference-call-ui">
               <div className="conf-header">
                 <h2>Live Conference Interception</h2>
                 <span className="conf-timer">00:12</span>
               </div>

               <div className="participants-grid">
                  <div className="participant avatar-dad">
                     <div className="p-avatar">👨‍🦳</div>
                     <span>Dad</span>
                  </div>
                  <div className="participant avatar-son">
                     <div className="p-avatar">👨‍💻</div>
                     <span>You</span>
                  </div>
                  {sharedState.status === 'guardian_joined' && (
                    <div className="participant avatar-scammer blink-red">
                       <div className="p-avatar" style={{ background: '#dc2626' }}>⚠️</div>
                       <span style={{ color: '#ef4444' }}>Scammer</span>
                    </div>
                  )}
               </div>

               <div className="conf-actions" style={{ marginTop: '30px' }}>
                 {sharedState.status === 'guardian_joined' ? (
                   <button className="btn-danger" style={{ padding: '16px 32px', fontSize: '1.1rem', width: '100%' }} onClick={disconnectScammer}>
                     Disconnect Scammer
                   </button>
                 ) : (
                   <button className="btn-success" style={{ padding: '16px 32px', fontSize: '1.1rem', width: '100%' }} onClick={endCall}>
                     End Call & Mark Safe
                   </button>
                 )}
               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
