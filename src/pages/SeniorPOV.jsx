import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, ShieldAlert, AlertOctagon, PhoneIncoming, Mic, CheckCircle, Loader } from 'lucide-react';
import { analyzeCallWithGemini } from '../utils/gemini';
import './SeniorPOV.css';

export default function SeniorPOV({ sharedState, setSharedState, geminiKey, isDualView }) {
  // Use shared state if in dual view, else local
  const [localState, setLocalState] = useState({
    status: 'idle',
    transcript: '',
    analysisResult: null,
  });
  
  const state = isDualView ? sharedState : localState;
  const updateState = isDualView ? setSharedState : setLocalState;

  const [isPanicActive, setIsPanicActive] = useState(false);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');

  // 15-second Auto Analyze Timer and Text to Speech Conversation
  const [conferenceSubtitles, setConferenceSubtitles] = useState('');
  
  useEffect(() => {
    let timer;
    if (state.status === 'listening') {
      timer = setTimeout(() => {
        stopListeningAndAnalyze();
      }, 15000); // Wait 15 seconds to listen
    }

    if (state.status === 'guardian_joined') {
      // Simulate physical conversation using Web Speech Synthesis and subtitles
      const synth = window.speechSynthesis;
      let scammerTimer, autoDisconnectTimer;

      const speak = (text, pitch, rate, isScammer = false) => {
        if (!synth) return;
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Find explicitly male voices
        const voices = synth.getVoices();
        const enVoices = voices.filter(v => v.lang.startsWith('en'));
        
        const maleVoices = enVoices.filter(v => 
          v.name.toLowerCase().includes('male') || 
          v.name.toLowerCase().includes('guy') || 
          v.name.toLowerCase().includes('david') || 
          v.name.toLowerCase().includes('mark') ||
          v.name.toLowerCase().includes('james') ||
          v.name.toLowerCase().includes('william') ||
          v.name.toLowerCase().includes('george')
        );

        // Fallback: Pick a standard english voice but lower pitch significantly to simulate male
        const baseVoiceList = maleVoices.length > 0 ? maleVoices : enVoices;

        if (baseVoiceList.length > 0) {
           if (isScammer && baseVoiceList.length > 1) {
             utterance.voice = baseVoiceList[baseVoiceList.length - 1]; // Pick last
           } else {
             utterance.voice = baseVoiceList[0]; // Pick first (Rahul)
           }
        }

        // Force a deeper pitch for realism, especially if using a generic voice
        utterance.pitch = maleVoices.length > 0 ? pitch : (isScammer ? 0.4 : 0.8);
        utterance.rate = rate;
        synth.speak(utterance);
      };

      // Timeline of events
      setConferenceSubtitles('Rahul: "Hello? Who is this and why are you asking for OTP?"');
      speak("Hello? Who is this and why are you asking my father for an OTP?", 1.0, 1.1, false);

      scammerTimer = setTimeout(() => {
        setConferenceSubtitles('Scammer: "I am Inspector Sharma from CBI. This is a legal matter."');
        speak("I am Inspector Sharma from the CBI. He is under digital arrest.", 0.6, 1.0, true);
      }, 3500);

      autoDisconnectTimer = setTimeout(() => {
        setConferenceSubtitles('Rahul: "This is a scam. I am disconnecting this call."');
        speak("This is a scam. I have recorded this call. I am disconnecting.", 1.2, 1.1, false);
      }, 8000);

      const finalDisconnect = setTimeout(() => {
        setConferenceSubtitles('');
        updateState(s => ({ ...s, status: 'safe_call' }));
      }, 11500);

      return () => {
        clearTimeout(timer);
        clearTimeout(scammerTimer);
        clearTimeout(autoDisconnectTimer);
        clearTimeout(finalDisconnect);
        if (synth) synth.cancel();
      };
    }

    return () => clearTimeout(timer);
  }, [state.status]);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN'; // Indian English for better local accuracy

    recognition.onstart = () => {
      updateState(s => ({ ...s, status: 'listening', transcript: '', analysisResult: null }));
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal || !event.results[i].isFinal) {
           finalTranscript += event.results[i][0].transcript;
        }
      }
      transcriptRef.current = finalTranscript;
      updateState(s => ({ ...s, transcript: finalTranscript }));
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
    };

    recognition.start();
  };

  const stopListeningAndAnalyze = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    const currentTranscript = transcriptRef.current;
    
    // If we have no transcript, just return to idle
    if (!currentTranscript.trim()) {
      updateState(s => ({ ...s, status: 'idle' }));
      return;
    }

    updateState(s => ({ ...s, status: 'analyzing' }));
    
    try {
      if (!geminiKey && !isDualView) {
        // Fallback mock if running standalone w/o key
        setTimeout(() => {
          const isSafe = !currentTranscript.toLowerCase().includes('otp') && !currentTranscript.toLowerCase().includes('police');
          updateState(s => ({
            ...s,
            status: isSafe ? 'safe' : 'scam',
            analysisResult: {
              status: isSafe ? 'safe' : 'scam',
              voiceAnalysis: 'Secure Voice Analysis: Biological human voice detected with standard pitch variance.',
              intentAnalysis: isSafe ? 'The phrase reflects standard conversation.' : 'This is a classic social engineering scam aiming to manipulate the victim.'
            }
          }));
        }, 1500);
        return;
      }

      console.log("Analyzing with Gemini...");
      const result = await analyzeCallWithGemini(currentTranscript, geminiKey || import.meta.env.VITE_GEMINI_API_KEY);
      console.log("Gemini Result:", result);
      
      updateState(s => ({
        ...s,
        status: result.status === 'scam' ? 'scam' : 'safe',
        analysisResult: result
      }));
    } catch (err) {
      console.error(err);
      alert("Failed to analyze text: " + err.message);
      updateState(s => ({ ...s, status: 'idle' }));
    }
  };

  const triggerPanic = () => {
    if (isDualView) {
      updateState(s => ({ ...s, status: 'panic' }));
    } else {
      setIsPanicActive(true);
      setTimeout(() => {
        setIsPanicActive(false);
      }, 4000);
    }
  };

  const resetState = () => {
    updateState(s => ({ ...s, status: 'idle', transcript: '', analysisResult: null }));
  };

  return (
    <div className="pov-container senior-theme">
      {!isDualView && (
        <header className="senior-header">
          <Link to="/" className="back-btn" style={{ margin: 0 }}>
            <ArrowLeft size={18} /> Exit
          </Link>
          <div className="s-logo">
            <ShieldCheck size={24} color="#10b981" />
            <h1>TrustNet</h1>
          </div>
        </header>
      )}

      {/* Main Content - Idle State */}
      {(state.status === 'idle') && (
        <main className="senior-content">
          <div className="status-ring secure animate-fade-in">
            <ShieldCheck size={64} className="status-icon secure" />
            <h2>System Secure</h2>
            <p>Protected by Rahul (Son)</p>
          </div>

          <div className="senior-controls animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <button className="panic-button" onClick={triggerPanic}>
              <AlertOctagon size={28} />
              PANIC BUTTON
            </button>
            
            <button className="btn-primary" style={{ padding: '16px', fontSize: '1.1rem', marginTop: '1rem' }} onClick={startListening}>
              <Mic size={20} /> Simulate Live Call
            </button>
          </div>
        </main>
      )}

      {/* Listening State (Call Interface) */}
      {state.status === 'listening' && (
        <div className="listening-ui">
          <div className="call-header">
            <h2 style={{ fontSize: '2rem', marginBottom: '0.2rem' }}>Unknown Number</h2>
            <span style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', fontFamily: 'monospace' }}>00:45</span>
          </div>

          <div className="mic-ripple" style={{ margin: '3rem 0' }}>
            <div className="mic-icon-wrapper">
              <Mic size={48} color="#3b82f6" />
            </div>
          </div>
          <h2 style={{ color: '#f8f9fa' }}>AI is listening to the caller...</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Auto-analyzing in 15 seconds</p>
          
          <div className="transcript-box" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
            <span className="transcript-label">LIVE TRANSCRIPT</span>
            <p>"{state.transcript || 'Speak now...'}"</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '500px' }}>
             <button className="panic-button" style={{ flex: 1, padding: '1rem', fontSize: '1rem' }} onClick={triggerPanic}>
               <AlertOctagon size={20} /> Panic
             </button>
             <button className="btn-danger" style={{ flex: 1, background: '#ef4444' }} onClick={stopListeningAndAnalyze}>
               End & Analyze Now
             </button>
          </div>
        </div>
      )}

      {/* Analyzing State */}
      {state.status === 'analyzing' && (
        <div className="listening-ui">
          <Loader size={64} color="#8b5cf6" className="spin-animation" style={{ marginBottom: '2rem' }} />
          <h2>AI is interpreting intent...</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Processing semantic context via Gemini 2.5 Flash</p>
        </div>
      )}

      {/* AI Analysis Report (Scam or Safe) */}
      {(state.status === 'scam' || state.status === 'safe') && (
        <div className="analysis-report-container">
          <div className={`analysis-card ${state.status}`}>
            <div className={`analysis-header ${state.status}`}>
              {state.status === 'scam' ? (
                <>
                  <div className="header-icon"><ShieldAlert size={40} /></div>
                  <h2>SCAM DETECTED!</h2>
                </>
              ) : (
                <>
                  <div className="header-icon"><CheckCircle size={40} /></div>
                  <h2>LOOKS SAFE</h2>
                </>
              )}
            </div>
            
            <div className="analysis-body">
              <div className="body-title">
                {state.status === 'scam' ? <ShieldAlert size={18} color="#dc2626"/> : <CheckCircle size={18} color="#10b981"/>}
                AI Analysis Report
              </div>
              
              <div className="analysis-text-block">
                <p style={{ marginBottom: '1.5rem', color: '#1e293b' }}>
                  <b>You said:</b> "{state.transcript}"
                </p>
                <p style={{ marginBottom: '1.5rem', color: '#475569' }}>
                  <b>Voice Analysis:</b> {state.analysisResult?.voiceAnalysis || 'Biological human voice detected.'}
                </p>
                <p style={{ color: '#0f172a', fontWeight: 500, lineHeight: 1.6 }}>
                  <b>Intent Analysis:</b> {state.analysisResult?.intentAnalysis || 'Analyzed intent based on context.'}
                </p>
              </div>
            </div>
          </div>

          <button className="btn-secondary" style={{ marginTop: '2rem' }} onClick={resetState}>
            Dismiss & Return
          </button>
        </div>
      )}

      {/* Guardian Joined Conference Call State */}
      {(state.status === 'guardian_joined' || state.status === 'safe_call') && (
        <div className="conference-call-ui">
           <div className="conf-header">
             <h2>Conference Call</h2>
             <span className="conf-timer">00:12</span>
           </div>

           <div className="participants-grid">
              <div className="participant avatar-dad">
                 <div className="p-avatar">👴</div>
                 <span>You</span>
              </div>
              <div className="participant avatar-son">
                 <div className="p-avatar">👨‍💻</div>
                 <span>Rahul (TrustNet)</span>
              </div>
              {state.status === 'guardian_joined' && (
                <div className="participant avatar-scammer blink-red">
                   <div className="p-avatar" style={{ background: '#dc2626' }}>⚠️</div>
                   <span style={{ color: '#ef4444' }}>Unknown Number</span>
                </div>
              )}
           </div>

           <div className="conf-status-text">
             {state.status === 'guardian_joined' ? 
               <span style={{ color: '#10b981' }}>Rahul has securely joined the line.</span> : 
               <span style={{ color: '#10b981' }}>Scammer disconnected. Call is now secure.</span>
             }
           </div>

           {/* Live Subtitles Simulation */}
           {state.status === 'guardian_joined' && conferenceSubtitles && (
              <div className="conference-subtitles glass-panel" style={{ padding: '1rem', marginBottom: '2rem', textAlign: 'center', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <p style={{ color: '#fbbf24', fontSize: '1.1rem', fontWeight: 500, fontStyle: 'italic' }}>{conferenceSubtitles}</p>
              </div>
           )}

           <div className="conf-actions" style={{ justifyContent: 'center' }}>
             <button className="btn-danger" style={{ borderRadius: '50%', width: '70px', height: '70px', padding: 0 }} onClick={resetState}>
               <PhoneIncoming size={32} style={{ transform: 'rotate(135deg)' }} />
             </button>
           </div>
        </div>
      )}

      {/* PANIC BUTTON SUCCESS (Standalone only, Dual uses Guardian modal) */}
      {(isPanicActive || (isDualView && state.status === 'panic')) && (
        <div className="panic-success">
          <div className="panic-success-card">
            <div className="success-icon-wrapper">
              <ShieldCheck size={50} className="success-icon" />
            </div>
            <h2>Emergency Signal Sent</h2>
            <p className="primary-msg">You are safe. Rahul (Son) has been alerted and is joining the line immediately.</p>
            <p className="secondary-msg">Do not disconnect. Wait for Rahul to speak.</p>
            <div className="presentation-note">
               Resets in 4 seconds for presentation purposes...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
