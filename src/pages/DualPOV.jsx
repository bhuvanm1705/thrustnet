import React, { useState, useEffect } from 'react';
import { ArrowLeft, Key } from 'lucide-react';
import { Link } from 'react-router-dom';
import GuardianPOV from './GuardianPOV';
import SeniorPOV from './SeniorPOV';
import './DualPOV.css';

export default function DualPOV() {
  const [geminiKey, setGeminiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY || '');
  const [showKeyModal, setShowKeyModal] = useState(!import.meta.env.VITE_GEMINI_API_KEY);
  const [tempKey, setTempKey] = useState('');

  // Shared state connecting the two POVs
  const [sharedState, setSharedState] = useState({
    status: 'idle', // idle, listening, analyzing, scam, safe, guardian_joined
    transcript: '', // live transcript text
    analysisResult: null, // { status, voiceAnalysis, intentAnalysis }
  });

  const saveKey = () => {
    if (tempKey.trim().length > 10) {
      setGeminiKey(tempKey.trim());
      setShowKeyModal(false);
    }
  };

  return (
    <div className="dual-pov-container">
      {/* Return Home Button */}
      <Link to="/" style={{ position: 'absolute', top: '15px', left: '15px', zIndex: 100, color: 'white', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: '20px', textDecoration: 'none' }}>
        <ArrowLeft size={16} /> Exit Presentation View
      </Link>

      {/* API Key Modal for Live Demo */}
      {showKeyModal && (
        <div className="api-key-overlay">
          <div className="api-key-modal">
            <Key size={48} color="#3b82f6" style={{ marginBottom: '1rem' }} />
            <h2>Gemini API Required</h2>
            <p>To run the live speech-to-text and AI analysis simulation, please enter your Gemini API Key.</p>
            <input 
              type="password" 
              placeholder="AIzaSy..." 
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveKey()}
            />
            <button className="btn-primary" style={{ width: '100%' }} onClick={saveKey}>
              Start Live Simulation
            </button>
            <button className="btn-secondary" style={{ width: '100%', marginTop: '10px' }} onClick={() => setShowKeyModal(false)}>
              Skip (Mock Mode)
            </button>
          </div>
        </div>
      )}

      {/* Left Pane: The Guardian */}
      <div className="dual-pane left">
        <div className="pane-label">POV 1: GUARDIAN</div>
        <GuardianPOV sharedState={sharedState} setSharedState={setSharedState} isDualView={true} />
      </div>

      {/* Right Pane: The Senior */}
      <div className="dual-pane right">
        <div className="pane-label">POV 2: SENIOR</div>
        <SeniorPOV sharedState={sharedState} setSharedState={setSharedState} geminiKey={geminiKey} isDualView={true} />
      </div>
    </div>
  );
}
